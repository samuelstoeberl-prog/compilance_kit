// Lädt die Datenbestände als eigene Chunks nach (kleineres Start-Bundle).
import { useEffect, useState } from 'react'
import type { Funding, Regulation } from '../types'
import meta from './meta.json'

export interface Datenbestand {
  regulations: Regulation[]
  fundings: Funding[]
}

export const datenMeta = meta as {
  fundings: { redaktionsstand: string; beschreibung: string }
  regulations: { redaktionsstand: string; beschreibung: string }
  letzte_automatische_pruefung: string | null
}

let cache: Promise<Datenbestand> | null = null

export function ladeDatenbestand(): Promise<Datenbestand> {
  if (!cache) {
    cache = Promise.all([import('./regulations.json'), import('./fundings.json')])
      .then(([r, f]) => ({
        regulations: r.default as Regulation[],
        fundings: f.default as Funding[],
      }))
      .catch(err => { cache = null; throw err })
  }
  return cache
}

export function useDatenbestand(): { daten: Datenbestand | null; fehler: boolean; erneut: () => void } {
  const [daten, setDaten] = useState<Datenbestand | null>(null)
  const [fehler, setFehler] = useState(false)
  const [versuch, setVersuch] = useState(0)

  useEffect(() => {
    let aktiv = true
    ladeDatenbestand()
      .then(d => { if (aktiv) { setDaten(d); setFehler(false) } })
      .catch(() => { if (aktiv) setFehler(true) })
    return () => { aktiv = false }
  }, [versuch])

  return { daten, fehler, erneut: () => { setFehler(false); setVersuch(n => n + 1) } }
}

export function formatDatum(iso: string | null | undefined): string {
  if (!iso) return '–'
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso)
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })
}
