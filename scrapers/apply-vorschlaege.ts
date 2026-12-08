/**
 * Redaktionelle Vorschläge prüfen, simulieren und (nur auf ausdrücklichen Befehl) anwenden.
 *
 * npx tsx scrapers/apply-vorschlaege.ts <datei.json>                      → Simulation (ändert nichts)
 * npx tsx scrapers/apply-vorschlaege.ts <datei.json> --bericht=<pfad.md>  → zusätzlich Markdown-Bericht schreiben
 * npx tsx scrapers/apply-vorschlaege.ts <datei.json> --anwenden [--min=hoch|mittel|niedrig] [--art=zuordnung|wertkorrektur] [--ids=a,b]
 *
 * Vorschläge mit `merkmale` werden nur angewendet, wenn src/utils/filter.ts das Feld `gilt_fuer.merkmale`
 * auswertet. Sonst blieben solche Einträge für alle sichtbar und das Ergebnis wäre irreführend.
 */
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const datei = args.find(a => !a.startsWith('--'))
if (!datei) { console.error('Vorschlagsdatei angeben'); process.exit(1) }
const opt = (k: string) => args.find(a => a.startsWith(`--${k}=`))?.split('=')[1]
const anwenden = args.includes('--anwenden')
const RANG = { hoch: 3, mittel: 2, niedrig: 1 } as const
type Sicherheit = keyof typeof RANG
const min = (opt('min') ?? 'hoch') as Sicherheit
const nurArt = opt('art')
const nurIds = opt('ids')?.split(',')

interface GiltFuer { rechtsformen?: string[]; branchen?: string[]; merkmale?: string[]; mitarbeiter_min?: number; bundeslaender?: string[] }
interface Zuordnung { art: 'zuordnung'; datei: 'regulations'; id: string; titel: string; kategorie: string; rechtsgrundlage: string; gilt_fuer_alt: GiltFuer; gilt_fuer_aenderung: GiltFuer; kategorie_neu?: string; sicherheit: Sicherheit; begruendung: string; hinweis?: string }
interface Wertkorrektur { art: 'wertkorrektur'; datei: 'regulations' | 'fundings'; id: string; titel: string; feld: string; alt: string; neu: string[]; sicherheit: Sicherheit; begruendung: string }
interface Inhalt { art: 'inhalt'; datei: 'regulations' | 'fundings'; id: string; titel: string; sicherheit: Sicherheit; begruendung: string; empfehlung: string }
type Vorschlag = Zuordnung | Wertkorrektur | Inhalt
interface VorschlagsDatei { erstellt_am: string; merkmale: Record<string, string>; semantik_merkmale: string; vorschlaege: Vorschlag[] }

const vd: VorschlagsDatei = JSON.parse(readFileSync(resolve(datei), 'utf-8'))
const regPath = resolve(root, 'src/data/regulations.json')
const fundPath = resolve(root, 'src/data/fundings.json')
type Eintrag = { id: string; title: string; category?: string; gilt_fuer: GiltFuer; relevanz_boost?: { branchen?: string[] } }
const regs: Eintrag[] = JSON.parse(readFileSync(regPath, 'utf-8'))
const funds: Eintrag[] = JSON.parse(readFileSync(fundPath, 'utf-8'))

// ── Profil-Logik: echter Filter der App (keine Kopie, damit Simulation und App nicht auseinanderlaufen) ──
import { filterRegulations } from '../src/utils/filter.js'
import { MERKMAL_KEYS } from '../src/config/profil-optionen.js'
import type { Regulation, UnternehmensProfil } from '../src/types.js'
type Profil = UnternehmensProfil & { merkmale: string[] }
const sichtbar = (liste: Eintrag[], p: Profil) =>
  new Set(filterRegulations(liste as unknown as Regulation[], p, {}).filter(r => r.status !== 'nicht_relevant').map(r => r.id))

// Fiktive Testprofile
const basis = { umsatz: '1 – 2 Mio. €', gruendungsjahr: '2011–2019', foerderzweck: [] as string[] }
const PROFILE: Profil[] = ([
  { name: 'IT-Dienstleister GmbH, 10–49', rechtsform: 'GmbH', branche: 'IT-Dienstleistungen & Software', mitarbeiter: '10–49', bundesland: 'Bayern', merkmale: [] },
  { name: 'Café, Einzelunternehmen, 1–9', rechtsform: 'Einzelunternehmen', branche: 'Gastronomie & Cafés', mitarbeiter: '1–9', bundesland: 'Berlin', merkmale: [] },
  { name: 'Elektro-Handwerk GmbH, 10–49', rechtsform: 'GmbH', branche: 'Handwerk', mitarbeiter: '10–49', bundesland: 'Nordrhein-Westfalen', merkmale: [] },
  { name: 'Spedition GmbH & Co. KG, 50–249 (+ Lkw, Gefahrgut)', rechtsform: 'GmbH & Co. KG', branche: 'Transport & Logistik', mitarbeiter: '50–249', bundesland: 'Niedersachsen', merkmale: ['nutzfahrzeuge', 'gefahrgut'] },
  { name: 'Steuerkanzlei GbR, 1–9 (+ Steuer/WP)', rechtsform: 'GbR', branche: 'Freie Berufe (Recht, Steuern, Architektur)', mitarbeiter: '1–9', bundesland: 'Hessen', merkmale: ['steuer_wp'] },
  { name: 'Pflegedienst gGmbH, 50–249 (+ Pflege)', rechtsform: 'gGmbH (gemeinnützig)', branche: 'Gesundheitswesen & Soziales', mitarbeiter: '50–249', bundesland: 'Sachsen', merkmale: ['pflege_krankenhaus'] },
  { name: 'Solo-Selbstständig Kreativ', rechtsform: 'Einzelunternehmen', branche: 'Kreativwirtschaft', mitarbeiter: '0', bundesland: 'Hamburg', merkmale: [] },
  { name: 'Großhandel KG, 50–249', rechtsform: 'KG', branche: 'Großhandel', mitarbeiter: '50–249', bundesland: 'Baden-Württemberg', merkmale: [] },
] as Omit<Profil, keyof typeof basis>[]).map(p => ({ ...basis, ...p }))

// ── Vorschläge auswählen ────────────────────────────────────────────────────────
const filterAktiv = readFileSync(resolve(root, 'src/utils/filter.ts'), 'utf-8').includes('merkmale')
// Merkmal-Schlüssel der Vorschläge müssen zur App passen
for (const k of Object.keys(vd.merkmale)) if (!MERKMAL_KEYS.includes(k)) throw new Error(`Merkmal "${k}" fehlt in src/config/profil-optionen.ts`)
// Inhaltliche Vorschläge werden nie automatisch angewendet (nur im Bericht gelistet)
// Vorschläge für Einträge, die es nicht mehr gibt (z. B. eingestellte Programme), entfallen
const vorhanden = (v: Vorschlag) => (v.datei === 'regulations' ? regs : funds).some(x => x.id === v.id)
const entfallen = vd.vorschlaege.filter(v => !vorhanden(v))
const auswahl = vd.vorschlaege.filter(v => v.art !== 'inhalt' && vorhanden(v) &&
  RANG[v.sicherheit] >= RANG[min] && (!nurArt || v.art === nurArt) && (!nurIds || nurIds.includes(v.id)))

function anwendenAuf(regsIn: Eintrag[], fundsIn: Eintrag[], liste: Vorschlag[]) {
  const r = structuredClone(regsIn), f = structuredClone(fundsIn)
  const idx = (arr: Eintrag[]) => new Map(arr.map(e => [e.id, e]))
  const ri = idx(r), fi = idx(f)
  const ersetze = (arr: string[] | undefined, alt: string, neu: string[]) =>
    arr ? [...new Set(arr.flatMap(v => (v === alt ? neu : [v])))] : arr
  for (const v of liste) {
    const e = (v.datei === 'regulations' ? ri : fi).get(v.id)
    if (!e) throw new Error(`Eintrag ${v.id} nicht gefunden`)
    if (v.art === 'inhalt') continue
    if (v.art === 'zuordnung') {
      e.gilt_fuer = { ...e.gilt_fuer, ...v.gilt_fuer_aenderung }
      if (v.kategorie_neu) e.category = v.kategorie_neu
    } else if (v.feld === 'gilt_fuer.rechtsformen') {
      e.gilt_fuer.rechtsformen = ersetze(e.gilt_fuer.rechtsformen, v.alt, v.neu)
    } else if (v.feld === 'relevanz_boost.branchen' && e.relevanz_boost) {
      e.relevanz_boost.branchen = ersetze(e.relevanz_boost.branchen, v.alt, v.neu)
    }
  }
  return { r, f }
}

// ── Bereits angewendet? (Vergleich mit den aktuellen Daten) ─────────────────────
function istAngewendet(v: Vorschlag): boolean {
  if (v.art === 'inhalt') return false
  const e = (v.datei === 'regulations' ? regs : funds).find(x => x.id === v.id)
  if (!e) return false
  if (v.art === 'zuordnung') {
    const passt = Object.entries(v.gilt_fuer_aenderung).every(([k, wert]) =>
      JSON.stringify(e.gilt_fuer[k as keyof GiltFuer]) === JSON.stringify(wert))
    return passt && (!v.kategorie_neu || e.category === v.kategorie_neu)
  }
  const werte = v.feld === 'gilt_fuer.rechtsformen' ? e.gilt_fuer.rechtsformen : e.relevanz_boost?.branchen
  return !!werte && !werte.includes(v.alt) && v.neu.every(n => werte.includes(n))
}
const angewendet = new Set(vd.vorschlaege.filter(istAngewendet))

// ── Simulation ──────────────────────────────────────────────────────────────────
const nachher = anwendenAuf(regs, funds, auswahl)
const zeilen: string[] = []
const titel = new Map(regs.map(e => [e.id, e.title]))
for (const p of PROFILE) {
  const vor = sichtbar(regs, p)
  const nach = sichtbar(nachher.r, p)
  const weg = [...vor].filter(id => !nach.has(id))
  const neu = [...nach].filter(id => !vor.has(id))
  zeilen.push(`| ${p.name} | ${vor.size} | ${nach.size} | ${weg.length} | ${neu.length} | ${neu.map(id => titel.get(id)).join('; ') || '–'} |`)
}

const n = (art: string, s?: Sicherheit) => vd.vorschlaege.filter(v => v.art === art && (!s || v.sicherheit === s)).length
console.log(`Vorschläge: ${vd.vorschlaege.length} (Zuordnung ${n('zuordnung')}: hoch ${n('zuordnung', 'hoch')}, mittel ${n('zuordnung', 'mittel')}, niedrig ${n('zuordnung', 'niedrig')} · Wertkorrektur ${n('wertkorrektur')})`)
if (entfallen.length) console.log(`Entfallen (Eintrag nicht mehr vorhanden): ${entfallen.length} – ${entfallen.map(v => v.id).join(', ')}`)
console.log(`Ausgewählt (min=${min}${nurArt ? `, art=${nurArt}` : ''}): ${auswahl.length} · Filter wertet Merkmale aus: ${filterAktiv ? 'ja' : 'nein'}`)
console.log('\nSimulation Pflichten je Testprofil (vorher → nachher, mit den Merkmalen des Profils):')
console.log('| Profil | vorher | nachher | ausgeblendet | neu sichtbar | neu sichtbar (Titel) |')
for (const z of zeilen) console.log(z)

// ── Bericht ─────────────────────────────────────────────────────────────────────
const berichtPfad = opt('bericht')
if (berichtPfad) {
  const esc = (s: string) => s.replace(/\|/g, '\\|')
  const gf = (g: GiltFuer) => [
    g.rechtsformen && g.rechtsformen[0] !== 'alle' ? `Rechtsform: ${g.rechtsformen.join(', ')}` : '',
    g.branchen && g.branchen[0] !== 'alle' ? `Branche: ${g.branchen.join(', ')}` : '',
    g.merkmale?.length ? `Merkmal: ${g.merkmale.join(', ')}` : '',
    g.mitarbeiter_min ? `ab ${g.mitarbeiter_min} MA` : '',
  ].filter(Boolean).join(' · ') || 'alle'
  const zu = vd.vorschlaege.filter((v): v is Zuordnung => v.art === 'zuordnung')
  const wk = vd.vorschlaege.filter((v): v is Wertkorrektur => v.art === 'wertkorrektur')
  const inh = vd.vorschlaege.filter((v): v is Inhalt => v.art === 'inhalt')
  const zuIds = new Set(zu.map(v => v.id))
  const normT = (t: string) => t.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim()
  const ohneBeschreibung = (regs as unknown as { title: string; beschreibung: string }[])
    .filter(e => normT(e.beschreibung) === normT(e.title)).length
  const restOhneZuordnung = regs.filter(e => !zuIds.has(e.id) && !e.gilt_fuer.merkmale?.length &&
    (!e.gilt_fuer.rechtsformen?.length || e.gilt_fuer.rechtsformen[0] === 'alle') &&
    (!e.gilt_fuer.branchen?.length || e.gilt_fuer.branchen[0] === 'alle') && !(e.gilt_fuer.mitarbeiter_min ?? 0) &&
    (!e.gilt_fuer.bundeslaender?.length || e.gilt_fuer.bundeslaender[0] === 'alle')).length
  const L: string[] = [
    '# Zuordnungsvorschläge für branchenspezifische Pflichten', '',
    `Vorschläge vom ${vd.erstellt_am} · Quelle: \`${datei}\``, '',
    `**Status laut aktuellen Daten: ${angewendet.size} von ${vd.vorschlaege.filter(v => v.art !== 'inhalt').length} automatisch anwendbaren Vorschlägen sind angewendet** (Häkchen in den Tabellen). Inhaltliche Überarbeitungen werden nie automatisch angewendet.`, '',
    'Fachliche Einschätzungen, keine Rechtsberatung. „Sicherheit“ beschreibt, wie belastbar die Einschätzung ist –',
    'nicht, ob die Pflicht existiert. Jeder Vorschlag ist vor dem Anwenden zu prüfen.', '',
    '## Entscheidung vorab: Merkmale', '',
    'Das heutige Datenmodell kennt nur Rechtsform, Branche, Mitarbeiterzahl und Bundesland. Viele dieser Pflichten',
    'hängen aber an einer **Tätigkeit** (Lkw über 3,5 t, Gefahrgut, Lebensmittel, BaFin-Erlaubnis), die quer zu den Branchen liegt.',
    'Vorgeschlagen ist daher ein neues Feld `gilt_fuer.merkmale`:', '',
    `> ${vd.semantik_merkmale}`, '',
    '**Umsetzung im Code (seit 03.12.2026 vorhanden):** `src/types.ts` (`merkmale` in `GiltFuer` und `UnternehmensProfil`),',
    '`src/utils/filter.ts` (ODER-Logik wie oben), `src/config/profil-optionen.ts` (Liste `MERKMALE`), optionaler',
    'Onboarding-Schritt „Ihre Tätigkeit“ und ein Hinweis im Dashboard mit Direktlink (`/onboarding?schritt=3`).', '',
    '**Folgen:**',
    '- Wer keine Tätigkeit angibt, sieht reine Merkmal-Pflichten nicht. Das ist sicherer als vorher (falsche Pflichten für alle),',
    '  kann aber echte Pflichten verbergen – deshalb der Hinweis im Dashboard.',
    '- Das optionale Backend (`backend/`) kennt Merkmale nicht; bei Backend-Betrieb gilt die Merkmal-Logik dort noch nicht.',
    '- Alternative ohne Modellerweiterung: nur Vorschläge ohne Merkmal anwenden (gezielt per `--ids=…`, z. B. Transparenzregister,',
    '  Güterkraftverkehr, ESPR, Wertkorrekturen). Reine Merkmal-Pflichten blieben dann wie heute für alle sichtbar.', '',
    '### Vorgeschlagene Merkmale', '', '| Schlüssel | Frage im Onboarding |', '|---|---|',
    ...Object.entries(vd.merkmale).map(([k, v]) => `| \`${k}\` | ${v} |`), '',
    '## Was diese Vorschläge nicht lösen', '',
    '- Auch nach Anwendung aller Vorschläge sieht ein typisches Profil noch rund 240–310 Pflichten als „offen“ (Simulation unten). Die übrigen',
    `  ${restOhneZuordnung} Pflichten ohne Einschränkung außerhalb der branchenspezifischen Kategorien (v. a. Umwelt, Arbeitsrecht, Steuer)`,
    '  brauchen dieselbe Prüfung, meist über Schwellenwerte (Beschäftigte, Umsatz, Anlagen) statt Branchen.',
    `- Bei ${ohneBeschreibung} von ${regs.length} Pflichten (darunter alle ${zu.length} hier behandelten) ist die Beschreibung identisch mit dem`,
    '  Titel. Nutzer erfahren also nicht, worin die Pflicht besteht. Das ist eine eigene redaktionelle Aufgabe.', '',
    `## Simulation (fiktive Testprofile): aktuelle Daten → nach Anwendung aller Vorschläge mit Sicherheit „${min}“ und darüber`, '',
    'Sind die Vorschläge schon angewendet, zeigen beide Spalten denselben Stand (Differenz 0).', '',
    '| Profil | Pflichten vorher | nachher | ausgeblendet | neu sichtbar | neu sichtbar (Titel) |', '|---|---|---|---|---|---|',
    ...zeilen, '',
    '„Neu sichtbar“ entsteht durch korrigierte Rechtsform-Werte (z. B. `OHG/KG` → `OHG`, `KG`).',
    'Profile mit Merkmalen zeigen, dass die passenden Pflichten erhalten bleiben.', '',
    `## Zuordnungen (${zu.length})`, '',
    '| ✓ | ID | Titel | bisher | Vorschlag | Sicherheit | Begründung / Hinweis |', '|---|---|---|---|---|---|---|',
    ...zu.map(v => `| ${angewendet.has(v) ? '[x]' : '[ ]'} | \`${v.id}\` | ${esc(v.titel)}${v.kategorie_neu ? ` *(Kategorie → ${v.kategorie_neu})*` : ''} | ${gf(v.gilt_fuer_alt)} | ${gf({ ...v.gilt_fuer_alt, ...v.gilt_fuer_aenderung })} | ${v.sicherheit} | ${esc(v.begruendung)}${v.hinweis ? `<br>⚠ ${esc(v.hinweis)}` : ''} |`), '',
    `## Wertkorrekturen (${wk.length})`, '',
    'Diese Werte passen zu keiner Auswahl im Onboarding. Die betroffenen Einträge erscheinen deshalb nie (Rechtsform) bzw.',
    'werden nicht hochgestuft (Boost). Rechtsform-Korrekturen sind mechanisch und sicher; Boost-Zuordnungen sind Ermessen.', '',
    'Auch scheinbar mechanische Korrekturen sind fachlich geprüft: Bei `reg-mitbestg` wird `OHG/KG` gestrichen statt aufgeteilt,',
    'weil das MitbestG für OHG/KG nicht gilt.', '',
    '| ✓ | Datei | ID | Feld | alt → neu | Sicherheit | Begründung |', '|---|---|---|---|---|---|---|',
    ...wk.map(v => `| ${angewendet.has(v) ? '[x]' : '[ ]'} | ${v.datei} | \`${v.id}\` | ${v.feld} | \`${v.alt}\` → ${v.neu.length ? v.neu.map(x => `\`${x}\``).join(', ') : '*(entfernen)*'} | ${v.sicherheit} | ${v.sicherheit === 'niedrig' ? 'Boost-Zuordnung nach Ermessen' : esc(v.begruendung)} |`), '',
    `## Inhaltliche Überarbeitung (nicht automatisch, ${inh.length})`, '',
    ...inh.map(v => `- [ ] \`${v.id}\` – ${v.titel}: ${v.begruendung} **Empfehlung:** ${v.empfehlung}`), '',
    '## Anwenden', '', '```bash',
    `npx tsx scrapers/apply-vorschlaege.ts ${datei}                                # Simulation`,
    `npx tsx scrapers/apply-vorschlaege.ts ${datei} --anwenden --art=wertkorrektur  # nur sichere Wertkorrekturen`,
    `npx tsx scrapers/apply-vorschlaege.ts ${datei} --anwenden --min=hoch          # alle mit Sicherheit „hoch“`,
    'npm run check:data', '```', '',
    'Das Skript prüft vor dem Anwenden, dass alle Merkmal-Schlüssel in `src/config/profil-optionen.ts` existieren.',
  ]
  writeFileSync(resolve(root, berichtPfad), L.join('\n') + '\n')
  console.log(`\nBericht: ${berichtPfad}`)
}

// ── Anwenden ────────────────────────────────────────────────────────────────────
if (anwenden) {
  const mitMerkmal = auswahl.filter(v => v.art === 'zuordnung' && v.gilt_fuer_aenderung.merkmale?.length)
  if (mitMerkmal.length && !filterAktiv) {
    console.error(`\n✗ ${mitMerkmal.length} ausgewählte Vorschläge nutzen \`merkmale\`, aber src/utils/filter.ts wertet das Feld noch nicht aus.`)
    console.error('  Erst Filter/Typen/Onboarding erweitern oder Auswahl einschränken (z. B. --art=wertkorrektur).')
    process.exit(1)
  }
  writeFileSync(regPath, JSON.stringify(nachher.r, null, 2) + '\n')
  writeFileSync(fundPath, JSON.stringify(nachher.f, null, 2) + '\n')
  console.log(`\n✓ ${auswahl.length} Vorschläge angewendet. Jetzt: npm run check:data und Diff prüfen.`)
}
