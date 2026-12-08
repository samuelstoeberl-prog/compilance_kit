import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from './SiteFooter'

export default function InfoSeite({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-sand-light font-sans flex flex-col">
      <header className="bg-white border-b border-sand-border px-4 sm:px-8 py-4">
        <Link to="/" className="font-serif text-ink text-xl font-bold">ComplianceKit</Link>
      </header>
      <main className="max-w-3xl w-full mx-auto px-4 sm:px-8 py-10 text-sm text-ink leading-relaxed space-y-4 [&_h2]:font-serif [&_h2]:text-lg [&_h2]:mt-8 [&_a]:underline">
        <h1 className="font-serif text-3xl font-bold">{titel}</h1>
        {children}
      </main>
      <SiteFooter />
    </div>
  )
}
