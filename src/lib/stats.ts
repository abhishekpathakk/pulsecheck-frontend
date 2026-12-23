import type { Check, Incident } from '../types'

/** Percentage of checks that were not down. */
export function uptime(checks: Check[]): number | null {
  if (!checks.length) return null
  return (checks.filter((c) => c.status !== 'down').length / checks.length) * 100
}

export function averageMs(checks: Check[]): number | null {
  const answered = checks.filter((c) => c.status !== 'down')
  if (!answered.length) return null
  return Math.round(answered.reduce((sum, c) => sum + c.ms, 0) / answered.length)
}

/** An incident opens after two failed checks in a row. Newest first. */
export function incidents(checks: Check[]): Incident[] {
  const found: Incident[] = []
  let run: Check[] = []
  const close = (to?: number) => {
    const first = run[0]
    if (first && run.length >= 2) found.unshift({ from: first.at, to, reason: first.reason ?? 'No response' })
    run = []
  }
  for (const check of checks) {
    if (check.status === 'down') run.push(check)
    else close(check.at)
  }
  close()
  return found
}
