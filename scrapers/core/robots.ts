// Minimaler robots.txt-Parser. Beachtet User-agent-Gruppen, Allow/Disallow
// (längste Übereinstimmung gewinnt) und Crawl-delay.
// Ist robots.txt nicht abrufbar (4xx), gilt alles als erlaubt; bei 5xx/Netzfehler
// wird die Domain konservativ ausgelassen.

import { BOT_NAME, USER_AGENT } from './identity.js'

interface Rules { allow: string[]; disallow: string[]; crawlDelayMs: number }
interface RobotsEntry { rules: Rules | null; unreachable: boolean }

const cache = new Map<string, RobotsEntry>()

function parse(txt: string): Rules {
  type Group = { agents: string[]; allow: string[]; disallow: string[]; delay: number }
  const groups: Group[] = []
  let cur: Group | null = null
  let lastWasAgent = false
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    if (!line) continue
    const i = line.indexOf(':')
    if (i < 0) continue
    const key = line.slice(0, i).trim().toLowerCase()
    const val = line.slice(i + 1).trim()
    if (key === 'user-agent') {
      if (!cur || !lastWasAgent) { cur = { agents: [], allow: [], disallow: [], delay: 0 }; groups.push(cur) }
      cur.agents.push(val.toLowerCase())
      lastWasAgent = true
      continue
    }
    lastWasAgent = false
    if (!cur) continue
    if (key === 'allow' && val) cur.allow.push(val)
    else if (key === 'disallow' && val) cur.disallow.push(val)
    else if (key === 'crawl-delay') cur.delay = Math.max(0, parseFloat(val) || 0)
  }
  const me = BOT_NAME.toLowerCase()
  const specific = groups.filter(g => g.agents.some(a => a !== '*' && me.includes(a)))
  const chosen = specific.length ? specific : groups.filter(g => g.agents.includes('*'))
  return {
    allow: chosen.flatMap(g => g.allow),
    disallow: chosen.flatMap(g => g.disallow),
    crawlDelayMs: Math.max(0, ...chosen.map(g => g.delay)) * 1000,
  }
}

function matchLen(path: string, pattern: string): number {
  const anchored = pattern.endsWith('$')
  const body = anchored ? pattern.slice(0, -1) : pattern
  const re = new RegExp('^' + body.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + (anchored ? '$' : ''))
  return re.test(path) ? body.length : -1
}

async function load(origin: string): Promise<RobotsEntry> {
  const hit = cache.get(origin)
  if (hit) return hit
  let entry: RobotsEntry
  try {
    const res = await fetch(`${origin}/robots.txt`, {
      headers: { 'User-Agent': USER_AGENT }, signal: AbortSignal.timeout(15_000),
    })
    if (res.ok) entry = { rules: parse(await res.text()), unreachable: false }
    else if (res.status >= 400 && res.status < 500) entry = { rules: null, unreachable: false }
    else entry = { rules: null, unreachable: true }
  } catch {
    entry = { rules: null, unreachable: true }
  }
  cache.set(origin, entry)
  return entry
}

export async function isAllowed(url: string): Promise<boolean> {
  const u = new URL(url)
  const e = await load(u.origin)
  if (e.unreachable) return false
  if (!e.rules) return true
  const path = u.pathname + u.search
  const a = Math.max(-1, ...e.rules.allow.map(p => matchLen(path, p)))
  const d = Math.max(-1, ...e.rules.disallow.map(p => matchLen(path, p)))
  return d < 0 || a >= d
}

/** true, wenn robots.txt des Hosts nicht abrufbar war (Netzfehler/5xx) – dann wird konservativ nichts abgerufen */
export async function robotsUnerreichbar(url: string): Promise<boolean> {
  return (await load(new URL(url).origin)).unreachable
}

export async function crawlDelayMs(origin: string): Promise<number> {
  return (await load(origin)).rules?.crawlDelayMs ?? 0
}
