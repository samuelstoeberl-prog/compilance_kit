/**
 * Datenqualitäts-Prüfung für src/data/*.json – läuft in CI bei jedem Pull Request.
 *
 * npm run check:data              → Fehler brechen ab (Exit 1), Warnungen nur Ausgabe
 * npm run check:data -- --report  → zusätzlich Markdown-Report nach scrapers/reports/datenqualitaet.md
 *
 * Fehler (blockieren):  doppelte IDs, fehlende Pflichtfelder, ungültige/unsichere URLs,
 *                       automatisch erfasste Einträge ohne Prüfstatus/Stand/Quelle,
 *                       personenbezogene Daten (E-Mail, Telefonnummer).
 * Warnungen:            nicht-amtliche Quellen, mögliche Dubletten, Umlaut-Umschreibungen,
 *                       Beschreibung = Titel, unbekannte Rechtsgrundlage.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'
import type { Funding, Regulation, Herkunft } from '../src/types.js'
import { RECHTSFORMEN, BRANCHEN, BUNDESLAENDER, MERKMAL_KEYS } from '../src/config/profil-optionen.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const fundings: Funding[] = JSON.parse(readFileSync(resolve(root, 'src/data/fundings.json'), 'utf-8'))
const regulations: Regulation[] = JSON.parse(readFileSync(resolve(root, 'src/data/regulations.json'), 'utf-8'))
const writeReport = process.argv.includes('--report')

const errors: string[] = []
const warnings: string[] = []

// Amtliche bzw. öffentlich-rechtliche Quellen für Rechtsgrundlagen
const AMTLICH = [
  /(^|\.)gesetze-im-internet\.de$/, /(^|\.)eur-lex\.europa\.eu$/, /(^|\.)europa\.eu$/, /\.bund\.de$/,
  /(^|\.)bundesfinanzministerium\.de$/, /(^|\.)bmas\.de$/, /(^|\.)baua\.de$/, /(^|\.)dguv\.de$/,
  /(^|\.)bzst\.de$/, /(^|\.)verpackungsregister\.org$/, /(^|\.)stiftung-ear\.de$/, /(^|\.)bafin\.de$/,
  /(^|\.)bundesnetzagentur\.de$/, /(^|\.)zoll\.de$/, /(^|\.)elster\.de$/, /(^|\.)ihk\.de$/, /(^|\.)bmwk\.de$/,
  /(^|\.)bmwe\.de$/, /(^|\.)bmj\.de$/, /(^|\.)bfdi\.bund\.de$/, /(^|\.)deutsche-rentenversicherung\.de$/,
  /(^|\.)arbeitsagentur\.de$/, /(^|\.)bundesanzeiger\.de$/, /(^|\.)unternehmensregister\.de$/,
  /(^|\.)umweltbundesamt\.de$/, /(^|\.)dehst\.de$/, /(^|\.)bsi\.bund\.de$/, /(^|\.)bfarm\.de$/,
  /(^|\.)bvl\.bund\.de$/, /(^|\.)minijob-zentrale\.de$/, /(^|\.)bundesjustizamt\.de$/,
  /(^|\.)bafa\.de$/, /(^|\.)kba\.de$/, /(^|\.)bmel\.de$/, /(^|\.)bmuv\.de$/, /(^|\.)bmbf\.de$/,
  /(^|\.)bundesfachstelle-barrierefreiheit\.de$/, /(^|\.)bauministerkonferenz\.de$/, /(^|\.)is-argebau\.de$/,
  // Körperschaften des öffentlichen Rechts (Kammern)
  /(^|\.)bstbk\.de$/, /(^|\.)brak\.de$/, /(^|\.)bak\.de$/, /(^|\.)zdh\.de$/, /(^|\.)hwk[a-z-]*\.de$/,
]
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
const PHONE_RE = /(?:\+49|0049)[\s/-]?\d{2,5}[\s/-]?\d{3,}/
const UMSCHREIBUNG_RE = /\b\w*(?:aett|aehl|oerd|uess|aess|ueb(?:er|ung)|baende|laender|pruef|fuer\b|koenn|muess|schaeft|aenderung)\w*/i

function host(u: string): string | null {
  try { return new URL(u).hostname.toLowerCase() } catch { return null }
}

function checkUrl(where: string, field: string, u: unknown, required: boolean) {
  if (u === undefined || u === null || u === '') {
    if (required) errors.push(`${where}: ${field} fehlt`)
    return
  }
  if (typeof u !== 'string') { errors.push(`${where}: ${field} ist kein Text`); return }
  try {
    const url = new URL(u)
    if (url.protocol !== 'https:') errors.push(`${where}: ${field} ist nicht https (${u})`)
    if (url.username || url.password) errors.push(`${where}: ${field} enthält Zugangsdaten`)
  } catch { errors.push(`${where}: ${field} ist keine gültige URL (${u})`) }
}

function texte(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) v.forEach(x => texte(x, out))
  else if (v && typeof v === 'object') Object.values(v).forEach(x => texte(x, out))
  return out
}

function checkHerkunft(where: string, e: Herkunft & { quelle_url?: string }) {
  const status = e.pruefstatus ?? 'redaktionell'
  if (!['redaktionell', 'ungeprueft', 'geprueft'].includes(status)) errors.push(`${where}: unbekannter pruefstatus "${status}"`)
  if (status !== 'redaktionell') {
    if (!e.stand || !/^\d{4}-\d{2}-\d{2}$/.test(e.stand)) errors.push(`${where}: pruefstatus=${status} ohne gültiges stand-Datum`)
    if (!e.quelle_url) errors.push(`${where}: pruefstatus=${status} ohne quelle_url`)
  }
  if (e.aenderungshinweis) {
    const h = e.aenderungshinweis
    if (!h.erkannt_am || !h.text) errors.push(`${where}: aenderungshinweis unvollständig`)
    checkUrl(where, 'aenderungshinweis.quelle_url', h.quelle_url, true)
  }
  const alle = texte(e)
  if (alle.some(t => EMAIL_RE.test(t))) errors.push(`${where}: enthält eine E-Mail-Adresse`)
  if (alle.some(t => PHONE_RE.test(t))) errors.push(`${where}: enthält eine Telefonnummer`)
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim()

function checkDubletten<T extends { id: string; title: string }>(name: string, list: T[]) {
  const ids = new Map<string, number>()
  for (const x of list) ids.set(x.id, (ids.get(x.id) ?? 0) + 1)
  for (const [id, n] of ids) if (n > 1) errors.push(`${name}: ID "${id}" kommt ${n}× vor`)
  const titles = new Map<string, string[]>()
  for (const x of list) {
    const k = norm(x.title)
    titles.set(k, [...(titles.get(k) ?? []), x.id])
  }
  for (const [, idsOfTitle] of titles) if (idsOfTitle.length > 1) warnings.push(`${name}: gleicher Titel bei ${idsOfTitle.join(', ')}`)
}

// Kategorien, deren Pflichten nur bestimmte Branchen betreffen. Ohne Zuordnung würden sie jedem Profil
// als offene Pflicht angezeigt (src/utils/filter.ts behandelt fehlende Einschränkungen als "gilt für alle").
const BRANCHENSPEZIFISCH = new Set(['Finanzmarkt', 'Gesundheit', 'Berufsrecht', 'Transport', 'Lebensmittelrecht', 'Gewerbezulassung', 'Produktrecht', 'Brandschutz'])

// ── Pflichten ────────────────────────────────────────────────────────────────
for (const r of regulations) {
  const w = `Pflicht ${r.id}`
  {
    const g = r.gilt_fuer ?? { rechtsformen: ['alle'] }
    const ohneZuordnung = g.rechtsformen?.[0] === 'alle' && (!g.branchen || g.branchen[0] === 'alle') && !g.merkmale?.length
      && !((g.mitarbeiter_min ?? 0) > 0) && (!g.bundeslaender || g.bundeslaender[0] === 'alle')
    if (ohneZuordnung && BRANCHENSPEZIFISCH.has(r.category)) warnings.push(`${w}: branchenspezifische Kategorie "${r.category}" ohne Branchenzuordnung – wird jedem Profil angezeigt`)
  }
  for (const f of ['id', 'title', 'category', 'beschreibung', 'rechtsgrundlage'] as const)
    if (!r[f] || typeof r[f] !== 'string') errors.push(`${w}: ${f} fehlt`)
  checkUrl(w, 'quelle_url', r.quelle_url, true)
  checkHerkunft(w, r)
  const h = host(r.quelle_url)
  if (h && !AMTLICH.some(re => re.test(h))) warnings.push(`${w}: Quelle nicht als amtlich bekannt (${h})`)
  if (r.beschreibung && norm(r.beschreibung) === norm(r.title)) warnings.push(`${w}: Beschreibung wiederholt nur den Titel`)
  try {
    if (new URL(r.quelle_url).pathname.replace(/\/+$/, '') === '') warnings.push(`${w}: Quelle verweist nur auf eine Startseite – konkrete Vorschrift verlinken`)
  } catch { /* ungültige URL wird oben als Fehler gemeldet */ }
  if (UMSCHREIBUNG_RE.test(`${r.title} ${r.beschreibung}`)) warnings.push(`${w}: mögliche Umlaut-Umschreibung (ae/oe/ue)`)
  if (r.rechtsgrundlage === 'Siehe Quelle') warnings.push(`${w}: Rechtsgrundlage nicht angegeben`)
}
checkDubletten('Pflichten', regulations)
{
  // Gleiche Rechtsgrundlage bei mehreren Pflichten → mögliche inhaltliche Dublette
  const proGrundlage = new Map<string, string[]>()
  for (const r of regulations) {
    const k = (r.rechtsgrundlage ?? '').toLowerCase().replace(/\s+/g, ' ').trim()
    if (k && k !== 'siehe quelle') proGrundlage.set(k, [...(proGrundlage.get(k) ?? []), r.id])
  }
  for (const [k, ids] of proGrundlage) if (ids.length > 1) warnings.push(`Pflichten: gleiche Rechtsgrundlage "${k}" bei ${ids.join(', ')}`)
}

// ── Förderprogramme ──────────────────────────────────────────────────────────
const TYPEN = ['Zuschuss', 'Kredit', 'Steuervorteil', 'Bürgschaft', 'Beteiligung', 'Beratungszuschuss']
const QUELLEN = ['EU', 'Bund', 'Bundesland', 'Gemeinde']
for (const f of fundings) {
  const w = `Förderung ${f.id}`
  for (const k of ['id', 'title', 'beschreibung', 'foerderer'] as const)
    if (!f[k] || typeof f[k] !== 'string') errors.push(`${w}: ${k} fehlt`)
  if (!TYPEN.includes(f.typ)) errors.push(`${w}: unbekannter typ "${f.typ}"`)
  if (!QUELLEN.includes(f.quelle)) errors.push(`${w}: unbekannte quelle "${f.quelle}"`)
  if (f.max_betrag !== null && (typeof f.max_betrag !== 'number' || f.max_betrag <= 0)) errors.push(`${w}: max_betrag unplausibel`)
  checkUrl(w, 'antrag_url', f.antrag_url, true)
  checkUrl(w, 'quelle_url', f.quelle_url, false)
  checkHerkunft(w, f)
  if (UMSCHREIBUNG_RE.test(`${f.title} ${f.beschreibung}`)) warnings.push(`${w}: mögliche Umlaut-Umschreibung (ae/oe/ue)`)
}
checkDubletten('Förderungen', fundings)

// ── Vokabular: Profilwerte müssen exakt den Onboarding-Auswahlen entsprechen ──────
// Ein abweichender Wert (z. B. "OHG/KG" statt "OHG"/"KG") passt zu keinem Profil – der Eintrag
// erscheint dann nie. Branchen dürfen zusätzlich die normalisierten Werte aus src/utils/filter.ts nutzen.
const BRANCHEN_NORM = ['Bau / Handwerk', 'Produktion / Fertigung', 'Handel / E-Commerce', 'Software / IT', 'Dienstleistungen',
  'Gastronomie / Hotellerie', 'Gesundheit / Pflege', 'Transport', 'Landwirtschaft']
function pruefeWerte(art: string, id: string, feld: string, werte: string[] | undefined, erlaubt: string[]) {
  for (const v of werte ?? []) {
    if (v !== 'alle' && !erlaubt.includes(v)) warnings.push(`${art} ${id}: ${feld}-Wert "${v}" gibt es im Onboarding nicht – passt zu keinem Profil`)
  }
}
for (const r of regulations) {
  pruefeWerte('Pflicht', r.id, 'rechtsformen', r.gilt_fuer?.rechtsformen, RECHTSFORMEN)
  pruefeWerte('Pflicht', r.id, 'branchen', r.gilt_fuer?.branchen, [...BRANCHEN, ...BRANCHEN_NORM])
  pruefeWerte('Pflicht', r.id, 'bundeslaender', r.gilt_fuer?.bundeslaender, BUNDESLAENDER)
  // Merkmale sind neu und müssen sauber sein: unbekannter Schlüssel = Fehler (Eintrag wäre für niemanden sichtbar)
  for (const m of r.gilt_fuer?.merkmale ?? []) {
    if (!MERKMAL_KEYS.includes(m)) errors.push(`Pflicht ${r.id}: unbekanntes Merkmal "${m}" (erlaubt: siehe MERKMALE in src/config/profil-optionen.ts)`)
  }
}
for (const f of fundings) {
  pruefeWerte('Förderung', f.id, 'rechtsformen', f.gilt_fuer?.rechtsformen, RECHTSFORMEN)
  pruefeWerte('Förderung', f.id, 'bundeslaender', f.gilt_fuer?.bundeslaender, BUNDESLAENDER)
}

// ── Ausgabe ──────────────────────────────────────────────────────────────────
const ungeprueft = [...regulations, ...fundings].filter(e => e.pruefstatus === 'ungeprueft').length
const hinweise = [...regulations, ...fundings].filter(e => e.aenderungshinweis).length
const summary = `Pflichten: ${regulations.length} · Förderungen: ${fundings.length} · ungeprüft: ${ungeprueft} · offene Änderungshinweise: ${hinweise} · Fehler: ${errors.length} · Warnungen: ${warnings.length}`

console.log(summary)
for (const e of errors) console.log(`  ✗ ${e}`)
if (process.argv.includes('--verbose')) for (const w of warnings) console.log(`  ⚠ ${w}`)
else if (warnings.length) console.log(`  (${warnings.length} Warnungen – mit --verbose anzeigen)`)

if (writeReport) {
  const dir = resolve(root, 'scrapers/reports')
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, 'datenqualitaet.md'), [
    '## Datenqualität', '', summary, '',
    ...(errors.length ? ['### Fehler', '', ...errors.map(e => `- ${e}`), ''] : []),
    ...(warnings.length ? ['<details><summary>Warnungen</summary>', '', ...warnings.map(w => `- ${w}`), '', '</details>', ''] : []),
  ].join('\n'))
}

process.exit(errors.length ? 1 : 0)
