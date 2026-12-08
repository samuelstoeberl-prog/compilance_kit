import type { Herkunft } from '../types'
import { formatDatum } from '../data/loader'

/** Zeigt deutlich an, wenn ein Eintrag automatisch erfasst oder eine Änderung erkannt wurde. */
export function HerkunftHinweis({ eintrag }: { eintrag: Herkunft }) {
  const ungeprueft = eintrag.pruefstatus === 'ungeprueft'
  const hinweis = eintrag.aenderungshinweis
  if (!ungeprueft && !hinweis) return null
  return (
    <div className="mt-2 space-y-1">
      {ungeprueft && (
        <p className="text-xs font-sans bg-amber-light text-amber-dark border border-amber/30 rounded-md px-2 py-1 inline-block">
          Automatisch erfasst{eintrag.stand ? ` am ${formatDatum(eintrag.stand)}` : ''} – noch nicht redaktionell geprüft.
          Angaben bitte an der Quelle prüfen.
        </p>
      )}
      {hinweis && (
        <p className="text-xs font-sans bg-amber-light text-amber-dark border border-amber/30 rounded-md px-2 py-1">
          Hinweis vom {formatDatum(hinweis.erkannt_am)}: {hinweis.text}{' '}
          <a href={hinweis.quelle_url} target="_blank" rel="noopener noreferrer" className="underline">Quelle ↗</a>
          {' '}– die Darstellung hier wurde noch nicht aktualisiert.
        </p>
      )}
    </div>
  )
}
