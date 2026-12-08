import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'fs'

// Schutz: VITE_-Variablen landen im öffentlichen Bundle. Namen, die nach Secrets aussehen,
// brechen den Build ab (z. B. ein versehentlich gesetztes VITE_ANTHROPIC_API_KEY).
// Ausgenommen sind ausdrücklich öffentliche Schlüssel wie VITE_CLERK_PUBLISHABLE_KEY.
const SECRET_NAME = /(KEY|SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE)/i
const OEFFENTLICH = /PUBLISHABLE_KEY$/i

// Security-Header aus vercel.json auch im lokalen `vite preview` setzen, damit CSP-Probleme
// vor dem Deployment auffallen.
function vercelHeaders(): Record<string, string> {
  try {
    const cfg = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf-8'))
    const block = cfg.headers?.find((h: { source: string }) => h.source === '/(.*)')
    return Object.fromEntries((block?.headers ?? []).map((h: { key: string; value: string }) => [h.key, h.value]))
  } catch {
    return {}
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const verdaechtig = Object.keys(env).filter(k => SECRET_NAME.test(k) && !OEFFENTLICH.test(k))
  if (verdaechtig.length) {
    throw new Error(`Build abgebrochen: ${verdaechtig.join(', ')} sieht nach einem Secret aus. VITE_-Variablen sind öffentlich.`)
  }
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': 'http://localhost:3001',
      },
    },
    preview: { headers: vercelHeaders() },
  }
})
