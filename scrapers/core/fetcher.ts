// Fetcher: ehrlicher Bot-User-Agent, kein Stealth, kein Umgehen von Schutzmaßnahmen.
// Playwright ist optional (SCRAPER_USE_BROWSER=1) nur für JS-gerenderte Seiten.

import * as cheerio from 'cheerio'
import { USER_AGENT } from './identity.js'

export class BlockedError extends Error {}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// ── Playwright Browser-Pool ───────────────────────────────────────────────────
let browser: import('playwright').Browser | null = null
let playwrightAvailable = process.env.SCRAPER_USE_BROWSER === '1'

async function getBrowser(): Promise<import('playwright').Browser | null> {
  if (!playwrightAvailable) return null
  if (browser) return browser
  try {
    const { chromium } = await import('playwright')
    browser = await chromium.launch({
      headless: true,
    })
    return browser
  } catch {
    playwrightAvailable = false
    console.log('  [Fetcher] Playwright nicht verfügbar – nutze fetch-Fallback')
    return null
  }
}

async function fetchWithPlaywright(url: string): Promise<string> {
  const b = await getBrowser()
  if (!b) throw new Error('Playwright nicht verfügbar')

  const ctx = await b.newContext({
    userAgent: USER_AGENT,
    locale: 'de-DE',
    viewport: { width: 1920, height: 1080 },
    extraHTTPHeaders: {
      'Accept-Language': 'de-DE,de;q=0.9',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    },
  })
  const page = await ctx.newPage()

  // Ressourcen-Blocking: Bilder, Fonts, Media sparen Bandbreite
  await page.route('**/*', route => {
    const type = route.request().resourceType()
    if (['image', 'media', 'font', 'stylesheet'].includes(type)) return route.abort()
    return route.continue()
  })

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25_000 })
    await page.waitForTimeout(1000)

    // Kein automatisches Bestätigen von Cookie-Bannern: Inhalt wird so geladen, wie er ohne Einwilligung erscheint.

    return await page.content()
  } finally {
    await ctx.close().catch(() => {})
  }
}

async function fetchWithFetch(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, 'Accept': 'text/html,application/xhtml+xml', 'Accept-Language': 'de-DE,de;q=0.9' },
    signal: AbortSignal.timeout(20_000),
    redirect: 'follow',
  })
  // Bei 403/429: nicht umgehen, Domain wird vom Crawler gesperrt.
  if (res.status === 403 || res.status === 429) throw new BlockedError(`HTTP ${res.status}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.text()
}

export async function fetchHtml(url: string, retries = 3): Promise<string> {
  for (let i = 0; i < retries; i++) {
    if (i > 0) await sleep(2 ** i * 1000)
    try {
      return playwrightAvailable
        ? await fetchWithPlaywright(url)
        : await fetchWithFetch(url)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      // Browser crashed → close and restart on next attempt
      if (/Target page|context or browser has been closed|browser has been closed/i.test(msg)) {
        if (browser) { browser.close().catch(() => {}); browser = null }
      }
      if (err instanceof BlockedError || i === retries - 1) throw err
    }
  }
  throw new Error('Max retries reached')
}

export function extractLinks(html: string, base: string): string[] {
  const $ = cheerio.load(html)
  const links: string[] = []
  $('a[href]').each((_, el) => {
    try { links.push(new URL($(el).attr('href')!, base).href) } catch { /* skip */ }
  })
  return links
}

export function extractPageText(html: string): { text: string; title: string; $: ReturnType<typeof cheerio.load> } {
  const $ = cheerio.load(html)
  const title = $('h1').first().text().trim() || $('title').first().text().trim()
  $('nav,footer,header,script,style,noscript,iframe,.cookie-banner,#cookie-consent,.breadcrumb,.pagination,.sidebar,aside').remove()
  const text = ($('main,article,.content,#content,.main-content,body').first().text())
    .replace(/\s+/g, ' ').trim()
  return { text, title, $ }
}

export async function closeBrowser() {
  if (browser) { await browser.close(); browser = null }
}
