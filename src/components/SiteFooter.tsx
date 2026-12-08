import { Link } from 'react-router-dom'

/** Fußzeile für öffentliche Seiten: Haftungshinweis und Links auf Impressum/Datenschutz. */
export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-sand-border bg-white px-4 sm:px-8 py-5 text-xs text-muted font-sans">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row gap-3 sm:items-start sm:justify-between">
        <p className="leading-relaxed max-w-3xl">
          Allgemeine Informationen ohne Gewähr für Vollständigkeit, Richtigkeit und Aktualität. Keine Rechts-,
          Steuer- oder Fördermittelberatung. Maßgeblich sind die verlinkten amtlichen Quellen und die Auskunft der
          zuständigen Stellen.
        </p>
        <nav className="flex gap-4 flex-shrink-0" aria-label="Rechtliches">
          <Link to="/quellen" className="hover:text-ink">Quellen &amp; Stand</Link>
          <Link to="/datenschutz" className="hover:text-ink">Datenschutz</Link>
          <Link to="/impressum" className="hover:text-ink">Impressum</Link>
        </nav>
      </div>
    </footer>
  )
}
