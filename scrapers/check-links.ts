/**
 * Link-Prüfung: Sind die verlinkten Quellen und Programmseiten noch erreichbar?
 *
 * npm run check:links                 → alle Links (dauert, da pro Host gedrosselt)
 * npm run check:links -- --limit=50   → Stichprobe
 *
 * Ändert keine Daten. Schreibt scrapers/reports/links.md für den Review-PR.
 * Ehrlicher User-Agent, robots.txt wird beachtet, max. 1 Anfrage je Host gleichzeitig,
 * Pause zwischen Anfragen an denselben Host. 403/429 gelten nicht als "kaputt",
 * sondern als "nicht prüfbar" (Seite blockiert automatisierte Abrufe).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { USER_AGENT } from './core/identity.js'
import { isAllowed, crawlDelayMs, robotsUnerreichbar } from './core/robots.js'
import { lookup } from 'dns/promises'
import type { Funding, Regulation } from '../src/types.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const fundings: Funding[] = JSON.parse(readFileSync(resolve(root, 'src/data/fundings.json'), 'utf-8'))
const regulations: Regulation[] = JSON.parse(readFileSync(resolve(root, 'src/data/regulations.json'), 'utf-8'))
const limit = parseInt(process.argv.find(a => a.startsWith('--limit='))?.split('=')[1] ?? '0')
// --hinweise: setzt bei nachweislich toten Links einen Änderungshinweis am Eintrag (und entfernt ihn,
// wenn der Link wieder erreichbar ist). Nur für den Review-PR gedacht, nie direkt auf main.
const setzeHinweise = process.argv.includes('--hinweise')
const HOST_DELAY_MS = 2000
const PARALLEL_HOSTS = 6

type Ergebnis = 'ok' | 'weitergeleitet' | 'kaputt' | 'nicht_pruefbar' | 'robots'
interface Check { url: string; ids: string[]; ergebnis: Ergebnis; detail: string }

const byUrl = new Map<string, string[]>()
const add = (url: string | undefined, id: string) => {
  if (!url) return
  byUrl.set(url, [...(byUrl.get(url) ?? []), id])
}
for (const f of fundings) { add(f.antrag_url, f.id); add(f.quelle_url, f.id) }
for (const r of regulations) add(r.quelle_url, r.id)

let urls = [...byUrl.keys()]
if (limit > 0) urls = urls.slice(0, limit)

const byHost = new Map<string, string[]>()
for (const u of urls) {
  try {
    const h = new URL(u).origin
    byHost.set(h, [...(byHost.get(h) ?? []), u])
  } catch { /* ungültige URLs meldet check-data */ }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function pruefe(url: string): Promise<Omit<Check, 'ids'>> {
  if (!(await isAllowed(url))) {
    if (await robotsUnerreichbar(url)) {
      // robots.txt nicht abrufbar: prüfen, ob der Host überhaupt existiert (nur DNS, kein Seitenabruf)
      const ok = await lookup(new URL(url).hostname).then(() => true, () => false)
      return ok
        ? { url, ergebnis: 'nicht_pruefbar', detail: 'robots.txt nicht abrufbar – Host wird nicht abgefragt' }
        : { url, ergebnis: 'kaputt', detail: 'Domain nicht auflösbar' }
    }
    return { url, ergebnis: 'robots', detail: 'durch robots.txt ausgeschlossen' }
  }
  const opts = { headers: { 'User-Agent': USER_AGENT }, redirect: 'follow' as const, signal: AbortSignal.timeout(20_000) }
  try {
    let res = await fetch(url, { ...opts, method: 'HEAD' })
    // Manche Server beantworten HEAD falsch (400/405/404) – dann mit GET gegenprüfen
    if (res.status >= 400) res = await fetch(url, { ...opts, method: 'GET' })
    if (res.status === 403 || res.status === 429) return { url, ergebnis: 'nicht_pruefbar', detail: `HTTP ${res.status}` }
    if (res.status === 404 || res.status === 410) return { url, ergebnis: 'kaputt', detail: `HTTP ${res.status}` }
    if (res.status >= 400) return { url, ergebnis: 'nicht_pruefbar', detail: `HTTP ${res.status}` }
    const ziel = new URL(res.url)
    if (ziel.hostname !== new URL(url).hostname) return { url, ergebnis: 'weitergeleitet', detail: `→ ${res.url}` }
    // Weiterleitung auf die Startseite deutet oft auf eine entfernte Unterseite hin
    if (new URL(url).pathname.length > 1 && (ziel.pathname === '/' || ziel.pathname === '')) {
      return { url, ergebnis: 'weitergeleitet', detail: `→ Startseite ${res.url}` }
    }
    return { url, ergebnis: 'ok', detail: `HTTP ${res.status}` }
  } catch (err) {
    const msg = err instanceof Error ? (err.cause instanceof Error ? err.cause.message : err.message) : String(err)
    if (/ENOTFOUND|EAI_AGAIN/.test(msg)) return { url, ergebnis: 'kaputt', detail: 'Domain nicht auflösbar' }
    return { url, ergebnis: 'nicht_pruefbar', detail: msg.slice(0, 80) }
  }
}

async function main() {
  console.log(`Link-Prüfung: ${urls.length} URLs auf ${byHost.size} Hosts`)
  const results: Check[] = []
  const hosts = [...byHost.entries()]
  let next = 0
  async function worker() {
    while (next < hosts.length) {
      const [origin, list] = hosts[next++]
      const delay = Math.max(HOST_DELAY_MS, await crawlDelayMs(origin))
      for (const u of list) {
        const r = await pruefe(u)
        results.push({ ...r, ids: byUrl.get(u) ?? [] })
        if (r.ergebnis !== 'ok') console.log(`  ${r.ergebnis.padEnd(14)} ${u} ${r.detail}`)
        await sleep(delay)
      }
    }
  }
  await Promise.all(Array.from({ length: PARALLEL_HOSTS }, worker))

  const count = (e: Ergebnis) => results.filter(r => r.ergebnis === e).length
  const summary = `Geprüft: ${results.length} · ok: ${count('ok')} · kaputt: ${count('kaputt')} · weitergeleitet: ${count('weitergeleitet')} · nicht prüfbar: ${count('nicht_pruefbar')} · robots.txt: ${count('robots')}`
  console.log(summary)

  const section = (titel: string, e: Ergebnis) => {
    const list = results.filter(r => r.ergebnis === e)
    return list.length ? [`### ${titel} (${list.length})`, '', ...list.map(r => `- ${r.url} – ${r.detail} – betrifft: ${r.ids.join(', ')}`), ''] : []
  }
  if (setzeHinweise && limit === 0) aktualisiereHinweise(results)

  mkdirSync(resolve(root, 'scrapers/reports'), { recursive: true })
  writeFileSync(resolve(root, 'scrapers/reports/links.md'), [
    '## Link-Prüfung', '', summary, '',
    '> Kaputte Links bitte im PR korrigieren oder den Eintrag prüfen (Programm evtl. eingestellt). "Nicht prüfbar" heißt nur, dass die Seite automatisierte Abrufe ablehnt.', '',
    ...section('Kaputt', 'kaputt'),
    ...section('Weitergeleitet', 'weitergeleitet'),
    ...section('Nicht prüfbar', 'nicht_pruefbar'),
  ].join('\n'))
}

function aktualisiereHinweise(results: Check[]) {
  const heute = new Date().toISOString().slice(0, 10)
  const status = new Map(results.map(r => [r.url, r]))
  let gesetzt = 0, entfernt = 0
  for (const f of fundings) {
    const r = status.get(f.antrag_url)
    if (!r) continue
    if (r.ergebnis === 'kaputt') {
      if (f.aenderungshinweis?.typ !== 'link') {
        f.aenderungshinweis = {
          typ: 'link',
          erkannt_am: heute,
          text: `Die verlinkte Programmseite ist nicht mehr erreichbar (${r.detail}). Das Programm wurde möglicherweise geändert, umbenannt oder eingestellt.`,
          quelle_url: new URL(f.antrag_url).origin + '/',
        }
        gesetzt++
      }
    } else if (r.ergebnis === 'ok' && f.aenderungshinweis?.typ === 'link') {
      delete f.aenderungshinweis
      entfernt++
    }
  }
  for (const reg of regulations) {
    const r = status.get(reg.quelle_url)
    if (!r) continue
    if (r.ergebnis === 'kaputt' && reg.aenderungshinweis?.typ !== 'link' && !reg.aenderungshinweis) {
      reg.aenderungshinweis = {
        typ: 'link',
        erkannt_am: heute,
        text: `Die verlinkte Quelle ist nicht mehr erreichbar (${r.detail}).`,
        quelle_url: new URL(reg.quelle_url).origin + '/',
      }
      gesetzt++
    } else if (r.ergebnis === 'ok' && reg.aenderungshinweis?.typ === 'link') {
      delete reg.aenderungshinweis
      entfernt++
    }
  }
  writeFileSync(resolve(root, 'src/data/fundings.json'), JSON.stringify(fundings, null, 2) + '\n')
  writeFileSync(resolve(root, 'src/data/regulations.json'), JSON.stringify(regulations, null, 2) + '\n')
  console.log(`Hinweise gesetzt: ${gesetzt} · entfernt: ${entfernt}`)
}

main().catch(e => { console.error(e); process.exit(1) })
