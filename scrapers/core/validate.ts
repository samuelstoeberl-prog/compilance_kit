// Validierung gescrapter Einträge. Alles, was hier durchfällt, wird NICHT übernommen.
import type { Funding, Regulation } from '../../src/types.js'

const FUNDING_TYPES = ['Zuschuss', 'Kredit', 'Steuervorteil', 'Bürgschaft', 'Beteiligung', 'Beratungszuschuss']
const FUNDING_SOURCES = ['EU', 'Bund', 'Bundesland', 'Gemeinde']
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
const PHONE_RE = /(?:\+49|0049|\(0\d+\)|\b0\d{2,5})[\s/-]?\d{3,}[\s/-]?\d{2,}/

function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) v.forEach(x => strings(x, out))
  else if (v && typeof v === 'object') Object.values(v).forEach(x => strings(x, out))
  return out
}

function isHttps(u: unknown): boolean {
  if (typeof u !== 'string') return false
  try {
    const url = new URL(u)
    return url.protocol === 'https:' && !url.username && !url.password
  } catch { return false }
}

function common(e: Record<string, unknown>, errs: string[]) {
  if (typeof e.id !== 'string' || !ID_RE.test(e.id) || e.id.length > 120) errs.push('id ungültig')
  if (typeof e.title !== 'string' || e.title.length < 5 || e.title.length > 120) errs.push('title ungültig')
  if (typeof e.beschreibung !== 'string' || e.beschreibung.length < 20 || e.beschreibung.length > 400) errs.push('beschreibung Länge ungültig')
  if (typeof e.stand !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.stand)) errs.push('stand fehlt')
  for (const s of strings(e)) {
    if (EMAIL_RE.test(s)) { errs.push('enthält E-Mail-Adresse (personenbezogene Daten)'); break }
  }
  for (const s of strings(e)) {
    if (PHONE_RE.test(s)) { errs.push('enthält mutmaßliche Telefonnummer'); break }
  }
}

export function validateFunding(f: Funding): string[] {
  const errs: string[] = []
  const e = f as unknown as Record<string, unknown>
  common(e, errs)
  if (!FUNDING_TYPES.includes(f.typ)) errs.push('typ ungültig')
  if (!FUNDING_SOURCES.includes(f.quelle)) errs.push('quelle ungültig')
  if (!f.foerderer || f.foerderer.length > 120) errs.push('foerderer fehlt')
  if (f.max_betrag !== null && !(typeof f.max_betrag === 'number' && f.max_betrag > 0 && f.max_betrag <= 100_000_000)) errs.push('max_betrag unplausibel')
  if (!isHttps(f.antrag_url)) errs.push('antrag_url kein https')
  if (!isHttps(f.quelle_url)) errs.push('quelle_url kein https')
  const bz = f.bearbeitungszeit_wochen
  if (!Array.isArray(bz) || bz.length !== 2 || bz[0] < 0 || bz[1] < bz[0] || bz[1] > 104) errs.push('bearbeitungszeit unplausibel')
  return errs
}

export function validateRegulation(r: Regulation): string[] {
  const errs: string[] = []
  common(r as unknown as Record<string, unknown>, errs)
  if (!r.category) errs.push('category fehlt')
  if (!isHttps(r.quelle_url)) errs.push('quelle_url kein https')
  if (!r.rechtsgrundlage) errs.push('rechtsgrundlage fehlt')
  return errs
}

/** Hinweise, die den Eintrag nicht blockieren, aber im PR-Review auffallen sollen. */
export function warningsRegulation(r: Regulation): string[] {
  const w: string[] = []
  if (r.rechtsgrundlage === 'Siehe Quelle') w.push('Rechtsgrundlage nicht erkannt, manuell ergänzen')
  if (r.category === 'Sonstiges') w.push('Kategorie unklar')
  return w
}
