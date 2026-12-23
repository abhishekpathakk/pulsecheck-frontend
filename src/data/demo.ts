/** DEMO DATA, used only when VITE_DEMO=true. Nothing here touches the network. */
import type { Check, CheckResult, Monitor, Status, Step } from '../types'
import type { Api } from './api'

const MINUTE = 60_000

async function checkUrl(url: string): Promise<CheckResult> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  const base = { url, at: Date.now() }
  const { hostname, protocol } = new URL(url)
  const steps = (tcp: number, http: number): Step[] => [
    { name: 'DNS', ms: 24, ok: true },
    { name: 'TCP', ms: tcp, ok: true },
    ...(protocol === 'https:' ? [{ name: 'TLS' as const, ms: 46, ok: true }] : []),
    { name: 'HTTP', ms: http, ok: true },
  ]
  const done = (status: Status, code: number, message: string, list: Step[]): CheckResult => ({
    ...base, status, code, message, steps: list, totalMs: list.reduce((sum, s) => sum + s.ms, 0),
  })

  if (hostname.startsWith('down.'))
    return {
      ...base, status: 'down', totalMs: 38, steps: [{ name: 'DNS', ms: 38, ok: false }],
      message: 'The domain name could not be found, so no connection was made.',
    }
  if (hostname.startsWith('blocked.'))
    return done('blocked', 403, 'The site answered but refused this request. It may still work for visitors.', steps(31, 88))
  if (hostname.startsWith('slow.'))
    return done('slow', 200, 'The site works, but took longer than one second to answer.', steps(35, 1735))
  return done('online', 200, 'The site answered normally.', steps(28, 114))
}

/** Same numbers on every load, so the screen is stable while we review it. */
function noise(seed: number) {
  let n = seed
  return () => {
    n = (n * 16807) % 2147483647
    return n / 2147483647
  }
}

function history(seed: number, typical: number, overrides: (i: number) => Partial<Check> = () => ({})): Check[] {
  const random = noise(seed)
  const now = Math.floor(Date.now() / MINUTE) * MINUTE
  return Array.from({ length: 60 }, (_, i) => {
    const ms = Math.round(typical * (0.82 + random() * 0.4))
    return { at: now - (59 - i) * MINUTE, ms, status: ms >= 1000 ? 'slow' : 'online', ...overrides(i) }
  })
}

const down = (reason: string): Partial<Check> => ({ status: 'down', ms: 0, reason })

function sampleMonitors(): Monitor[] {
  return [
    { id: '1', url: 'https://shop.example.com/', checks: history(11, 210, (i) => (i >= 31 && i <= 35 ? down('503 Service Unavailable') : {})) },
    { id: '2', url: 'https://api.example.com/health', checks: history(29, 94) },
    { id: '3', url: 'https://reports.example.com/', checks: history(47, 1240) },
    { id: '4', url: 'https://partners.example.com/', checks: history(83, 160, () => ({ status: 'blocked', reason: '403 Forbidden' })) },
    { id: '5', url: 'https://old-blog.example.com/', checks: history(61, 380, (i) => (i >= 52 ? down('Connection timed out') : {})) },
  ]
}

let monitors = sampleMonitors()

export const demoApi: Api = {
  checkUrl,
  listMonitors: async () => monitors,
  async addMonitor(url) {
    const { at, status, totalMs, message } = await checkUrl(url)
    const monitor = { id: crypto.randomUUID(), url, checks: [{ at, status, ms: totalMs, reason: status === 'down' ? message : undefined }] }
    monitors = [monitor, ...monitors]
    return monitor
  },
  async removeMonitor(id) {
    monitors = monitors.filter((m) => m.id !== id)
  },
}
