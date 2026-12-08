import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/clerk-react'
import { deDE } from '@clerk/localizations'
import { Analytics } from '@vercel/analytics/react'
import { ProfilProvider } from './context/ProfilContext'
// Schriften lokal ausliefern (keine Verbindung zu Google Fonts → keine IP-Übermittlung an Dritte)
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-ext-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-ext-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-ext-600.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource/dm-sans/latin-ext-700.css'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/dm-serif-display/latin-ext-400.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-ext-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-ext-500.css'
import '@fontsource/ibm-plex-mono/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-ext-700.css'
import './index.css'
import App from './App.tsx'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY || PUBLISHABLE_KEY.includes('DEIN_KEY')) {
  document.getElementById('root')!.innerHTML =
    '<div style="font-family:sans-serif;padding:2rem;color:#dc2626">' +
    '<h2>Konfigurationsfehler</h2>' +
    '<p>VITE_CLERK_PUBLISHABLE_KEY fehlt in den Environment Variables.</p>' +
    '</div>'
  throw new Error('VITE_CLERK_PUBLISHABLE_KEY not configured')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      localization={deDE}
      afterSignInUrl="/"
      afterSignOutUrl="/login"
    >
      <BrowserRouter>
        <ProfilProvider>
          <App />
        </ProfilProvider>
      </BrowserRouter>
      <Analytics />
    </ClerkProvider>
  </StrictMode>,
)
