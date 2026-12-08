// Additives Merge + Review-Report. Bestehende Einträge werden NIE überschrieben.
import { mkdirSync, writeFileSync } from 'fs'
import { resolve } from 'path'

interface Item { id: string; title: string; quelle_url?: string; antrag_url?: string }

/** Gescrapte Texte entschärfen: kein Markdown/HTML, keine @-Erwähnungen, begrenzte Länge. */
const md = (s: string, max = 160) => s
  .slice(0, max)
  .replace(/[\\`*_{}[\]()#+!|<>~]/g, c => `\\${c}`)
  .replace(/@/g, '@\u200b')
  .replace(/\s+/g, ' ')
/** URLs als Code darstellen (nicht klickbar formatiert, keine Markdown-Interpretation). */
const code = (s: string | undefined) => '`' + (s ?? '').replace(/`/g, '').slice(0, 300) + '`'

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9äöüß]+/g, ' ').trim()
const normUrl = (u?: string) => (u ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/[/?#].*$/, m => m).replace(/\/$/, '').toLowerCase()

export interface MergeResult<T> {
  merged: T[]
  added: T[]
  rejected: { item: T; reasons: string[] }[]
  duplicates: T[]
  changed: { existing: T; fresh: T; fields: string[] }[]
}

export function mergeAdditive<T extends Item>(
  existing: T[], fresh: T[], validate: (x: T) => string[], diffFields: (keyof T)[],
): MergeResult<T> {
  const ids = new Map(existing.map(e => [e.id, e]))
  const titles = new Set(existing.map(e => norm(e.title)))
  const urls = new Set(existing.flatMap(e => [normUrl(e.quelle_url), normUrl(e.antrag_url)]).filter(Boolean))
  const res: MergeResult<T> = { merged: [...existing], added: [], rejected: [], duplicates: [], changed: [] }

  for (const f of fresh) {
    const ex = ids.get(f.id)
    if (ex) {
      const fields = diffFields.filter(k => JSON.stringify(ex[k]) !== JSON.stringify(f[k])).map(String)
      if (fields.length) res.changed.push({ existing: ex, fresh: f, fields })
      continue
    }
    if (titles.has(norm(f.title)) || (f.quelle_url && urls.has(normUrl(f.quelle_url)))) { res.duplicates.push(f); continue }
    const reasons = validate(f)
    if (reasons.length) { res.rejected.push({ item: f, reasons }); continue }
    res.added.push(f); res.merged.push(f)
    ids.set(f.id, f); titles.add(norm(f.title)); if (f.quelle_url) urls.add(normUrl(f.quelle_url))
  }
  return res
}

export function writeReport<T extends Item>(name: string, r: MergeResult<T>, warn: (x: T) => string[] = () => []) {
  const l: string[] = []
  l.push(`## Scraper-Report: ${name}`, '',
    `Neu übernommen: **${r.added.length}** · Abgelehnt (Validierung): ${r.rejected.length} · Duplikate: ${r.duplicates.length} · Abweichungen zu bestehenden Einträgen (nicht angewandt): ${r.changed.length}`, '',
    '> Prüfe jeden neuen Eintrag gegen die verlinkte Originalquelle, bevor du mergst. Automatisch extrahierte Angaben (Beträge, Fristen, Rechtsgrundlagen) können falsch sein.', '')
  if (r.added.length) {
    l.push('### Neue Einträge', '')
    for (const a of r.added) {
      const w = warn(a)
      l.push(`- **${md(a.title)}** (${code(a.id)}) – ${code(a.quelle_url ?? a.antrag_url)}${w.length ? `\n  - ⚠ ${md(w.join('; '))}` : ''}`)
    }
    l.push('')
  }
  if (r.changed.length) {
    l.push('### Abweichungen bei bestehenden Einträgen (nur Hinweis, nichts geändert)', '')
    for (const c of r.changed) l.push(`- ${code(c.existing.id)}: ${c.fields.join(', ')}`)
    l.push('')
  }
  if (r.rejected.length) {
    l.push('### Abgelehnt', '')
    for (const x of r.rejected) l.push(`- ${md(x.item.title)}: ${x.reasons.join(', ')}`)
    l.push('')
  }
  const dir = resolve(process.cwd(), 'scrapers/reports')
  mkdirSync(dir, { recursive: true })
  const path = resolve(dir, `${name}.md`)
  writeFileSync(path, l.join('\n'))
  return path
}
