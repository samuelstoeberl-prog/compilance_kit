/**
 * Rechtsstand-Monitor für Bundesrecht (Quelle: gesetze-im-internet.de, BMJ/BfJ).
 *
 * npm run monitor:rechtsstand                → prüfen, Report schreiben, Hinweise setzen, Basis aktualisieren
 * npm run monitor:rechtsstand -- --dry-run   → nur prüfen und berichten, nichts schreiben
 *
 * Ablauf:
 *  1. Alle Pflichten mit quelle_url auf gesetze-im-internet.de → Gesetzes-Kürzel (erstes Pfadsegment).
 *  2. Je Gesetz die offizielle XML-Fassung laden (https://www.gesetze-im-internet.de/<kuerzel>/xml.zip)
 *     und die Standangaben lesen (<standangabe><standtyp>…</standtyp><standkommentar>…</standkommentar>).
 *  3. Mit der gespeicherten Basis (scrapers/state/rechtsstand.json) vergleichen.
 *  4. Bei Änderung: betroffene Pflichten erhalten einen `aenderungshinweis` (typ "rechtsgrundlage").
 *     Der Inhalt der Pflicht wird NICHT verändert – das bleibt eine redaktionelle Aufgabe im Review-PR.
 *
 * Beim ersten Lauf (keine Basis vorhanden) wird nur die Basis angelegt, ohne Hinweise.
 * Ehrlicher User-Agent, robots.txt wird beachtet, 1 Anfrage gleichzeitig mit Pause.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import { inflateRawSync } from 'zlib'
import { USER_AGENT } from './core/identity.js'
import { isAllowed, crawlDelayMs } from './core/robots.js'
import type { Regulation } from '../src/types.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const REG_PATH = resolve(root, 'src/data/regulations.json')
const STATE_PATH = resolve(root, 'scrapers/state/rechtsstand.json')
const REPORT_PATH = resolve(root, 'scrapers/reports/rechtsstand.md')
const ORIGIN = 'https://www.gesetze-im-internet.de'
const dryRun = process.argv.includes('--dry-run')

interface Stand { jurabk: string; standangaben: string[]; abgerufen_am: string; etag?: string }
type State = Record<string, Stand>

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))
const heute = new Date().toISOString().slice(0, 10)

/** Entpackt die erste Datei eines ZIP-Archivs (gesetze-im-internet liefert genau eine XML-Datei). */
function ersteDateiAusZip(buf: Buffer): Buffer {
  // End of Central Directory suchen
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) throw new Error('ZIP: kein Central Directory')
  const cdOffset = buf.readUInt32LE(eocd + 16)
  if (buf.readUInt32LE(cdOffset) !== 0x02014b50) throw new Error('ZIP: ungültiger Central-Directory-Eintrag')
  const method = buf.readUInt16LE(cdOffset + 10)
  const compSize = buf.readUInt32LE(cdOffset + 20)
  const localOffset = buf.readUInt32LE(cdOffset + 42)
  if (buf.readUInt32LE(localOffset) !== 0x04034b50) throw new Error('ZIP: ungültiger lokaler Header')
  const nameLen = buf.readUInt16LE(localOffset + 26)
  const extraLen = buf.readUInt16LE(localOffset + 28)
  const start = localOffset + 30 + nameLen + extraLen
  const data = buf.subarray(start, start + compSize)
  if (method === 0) return data
  if (method === 8) return inflateRawSync(data)
  throw new Error(`ZIP: Kompressionsmethode ${method} nicht unterstützt`)
}

const decode = (s: string) => s
  .replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()

/** Liest Kürzel und Standangaben aus dem ersten <norm>-Element (Metadaten des gesamten Gesetzes). */
function parseStand(xml: string): { jurabk: string; standangaben: string[] } {
  const ersteNorm = xml.match(/<norm\b[\s\S]*?<\/norm>/)?.[0] ?? ''
  const meta = ersteNorm.match(/<metadaten>([\s\S]*?)<\/metadaten>/)?.[1] ?? ''
  const jurabk = decode(meta.match(/<jurabk>([\s\S]*?)<\/jurabk>/)?.[1] ?? '')
  const standangaben = [...meta.matchAll(/<standangabe\b[^>]*>([\s\S]*?)<\/standangabe>/g)].map(m => {
    const typ = decode(m[1].match(/<standtyp>([\s\S]*?)<\/standtyp>/)?.[1] ?? '')
    const kommentar = decode(m[1].match(/<standkommentar>([\s\S]*?)<\/standkommentar>/)?.[1] ?? '')
    return `${typ}: ${kommentar}`
  })
  return { jurabk, standangaben }
}

/** Lädt die Standangaben; mit bekanntem ETag als bedingte Anfrage (304 = unverändert, kein Download). */
async function ladeStand(kuerzel: string, bekannt?: Stand): Promise<Stand> {
  const url = `${ORIGIN}/${kuerzel}/xml.zip`
  if (!(await isAllowed(url))) throw new Error('durch robots.txt ausgeschlossen')
  const headers: Record<string, string> = { 'User-Agent': USER_AGENT }
  if (bekannt?.etag) headers['If-None-Match'] = bekannt.etag
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(30_000) })
  if (res.status === 304 && bekannt) return { ...bekannt, abgerufen_am: heute }
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const xml = ersteDateiAusZip(Buffer.from(await res.arrayBuffer())).toString('utf-8')
  const { jurabk, standangaben } = parseStand(xml)
  if (!jurabk) throw new Error('Kein <jurabk> gefunden – Format geändert?')
  return { jurabk, standangaben, abgerufen_am: heute, etag: res.headers.get('etag') ?? undefined }
}

function kuerzelAus(url: string): string | null {
  try {
    const u = new URL(url)
    if (!/(^|\.)gesetze-im-internet\.de$/.test(u.hostname)) return null
    const seg = u.pathname.split('/').filter(Boolean)[0]
    return seg && /^[a-z0-9_\-äöü]+$/i.test(seg) && !seg.endsWith('.html') ? seg.toLowerCase() : null
  } catch { return null }
}

async function main() {
  const regulations: Regulation[] = JSON.parse(readFileSync(REG_PATH, 'utf-8'))
  const alt: State | null = existsSync(STATE_PATH) ? JSON.parse(readFileSync(STATE_PATH, 'utf-8')) : null

  const proKuerzel = new Map<string, Regulation[]>()
  for (const r of regulations) {
    const k = kuerzelAus(r.quelle_url)
    if (k) proKuerzel.set(k, [...(proKuerzel.get(k) ?? []), r])
  }
  const euAnzahl = regulations.filter(r => /eur-lex\.europa\.eu/.test(r.quelle_url)).length
  const sonstige = regulations.length - [...proKuerzel.values()].flat().length - euAnzahl

  console.log(`Rechtsstand-Monitor: ${proKuerzel.size} Bundesgesetze für ${[...proKuerzel.values()].flat().length} Pflichten${alt ? '' : ' (erster Lauf: Basis wird angelegt)'}`)

  const neu: State = { ...(alt ?? {}) }
  const geaendert: { kuerzel: string; vorher: string[]; nachher: string[]; ids: string[] }[] = []
  const fehler: { kuerzel: string; grund: string; ids: string[] }[] = []
  const delay = Math.max(1500, await crawlDelayMs(ORIGIN))

  for (const [kuerzel, regs] of [...proKuerzel.entries()].sort()) {
    try {
      const stand = await ladeStand(kuerzel, alt?.[kuerzel])
      const vorher = alt?.[kuerzel]?.standangaben
      if (alt && vorher && JSON.stringify(vorher) !== JSON.stringify(stand.standangaben)) {
        geaendert.push({ kuerzel, vorher, nachher: stand.standangaben, ids: regs.map(r => r.id) })
        console.log(`  geändert  ${kuerzel}: ${stand.standangaben.join(' | ')}`)
      }
      neu[kuerzel] = stand
    } catch (err) {
      const grund = err instanceof Error ? err.message : String(err)
      fehler.push({ kuerzel, grund, ids: regs.map(r => r.id) })
      console.log(`  Fehler    ${kuerzel}: ${grund}`)
    }
    await sleep(delay)
  }

  // Hinweise an betroffenen Pflichten setzen (Inhalt bleibt unverändert)
  let hinweise = 0
  // Nicht mehr veröffentlichte Vorschrift (HTTP 404): meist aufgehoben oder unter neuem Kürzel ersetzt
  for (const f of fehler.filter(f => /HTTP 404/.test(f.grund))) {
    for (const r of regulations) {
      if (!f.ids.includes(r.id) || r.aenderungshinweis?.typ === 'rechtsgrundlage') continue
      r.aenderungshinweis = {
        typ: 'rechtsgrundlage',
        erkannt_am: heute,
        text: 'Die verlinkte Vorschrift ist unter dieser Adresse nicht mehr veröffentlicht – sie wurde möglicherweise aufgehoben oder durch eine neue Fassung ersetzt.',
        quelle_url: `${ORIGIN}/`,
      }
      hinweise++
    }
  }
  for (const g of geaendert) {
    const jurabk = neu[g.kuerzel]?.jurabk ?? g.kuerzel
    const zuletzt = g.nachher.find(s => s.startsWith('Stand:')) ?? g.nachher[0] ?? 'Änderung erkannt'
    for (const r of regulations) {
      if (!g.ids.includes(r.id)) continue
      r.aenderungshinweis = {
        typ: 'rechtsgrundlage',
        erkannt_am: heute,
        text: `Die zugrunde liegende Vorschrift (${jurabk}) wurde geändert – ${zuletzt}. Ob sich diese Pflicht dadurch ändert, ist noch nicht geprüft.`,
        quelle_url: `${ORIGIN}/${g.kuerzel}/`,
      }
      hinweise++
    }
  }

  const report = [
    '## Rechtsstand-Monitor (Bundesrecht)', '',
    `Geprüft: ${proKuerzel.size} Gesetze/Verordnungen · geändert seit letzter Prüfung: ${geaendert.length} · Fehler: ${fehler.length} · gesetzte Hinweise: ${hinweise}`,
    alt ? '' : '_Erster Lauf: Basis angelegt, daher keine Änderungen gemeldet._',
    `Nicht automatisch überwacht: ${euAnzahl} Pflichten mit EU-Rechtsgrundlage (EUR-Lex), ${sonstige} mit sonstigen Quellen.`, '',
    '> Bei geänderten Vorschriften die betroffenen Pflichten inhaltlich prüfen, ggf. Beschreibung/Rechtsgrundlage anpassen, `stand` setzen und den `aenderungshinweis` entfernen.', '',
    ...(geaendert.length ? ['### Geänderte Vorschriften', '', ...geaendert.map(g =>
      `- **${neu[g.kuerzel]?.jurabk ?? g.kuerzel}** (${ORIGIN}/${g.kuerzel}/)\n  - vorher: ${g.vorher.join(' | ') || '–'}\n  - jetzt: ${g.nachher.join(' | ') || '–'}\n  - betrifft: ${g.ids.join(', ')}`), ''] : []),
    ...(fehler.length ? ['### Nicht abrufbar', '', ...fehler.map(f => `- ${f.kuerzel}: ${f.grund} (betrifft: ${f.ids.join(', ')})`), ''] : []),
  ].join('\n')

  console.log(`Geändert: ${geaendert.length} · Fehler: ${fehler.length} · Hinweise: ${hinweise}`)
  if (dryRun) { console.log('\n' + report); return }

  mkdirSync(dirname(STATE_PATH), { recursive: true })
  mkdirSync(dirname(REPORT_PATH), { recursive: true })
  const sortiert = Object.fromEntries(Object.entries(neu).sort(([a], [b]) => a.localeCompare(b)))
  writeFileSync(STATE_PATH, JSON.stringify(sortiert, null, 2) + '\n')
  writeFileSync(REPORT_PATH, report)
  if (hinweise) writeFileSync(REG_PATH, JSON.stringify(regulations, null, 2) + '\n')
}

main().catch(e => { console.error('✗', e); process.exit(1) })
