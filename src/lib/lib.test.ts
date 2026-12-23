import { describe, expect, it } from 'vitest'
import type { Check, Status } from '../types'
import { averageMs, incidents, uptime } from './stats'
import { parseUrl } from './url'

describe('parseUrl', () => {
  it('adds https when no scheme is given', () => {
    expect(parseUrl(' example.com ')).toEqual({ ok: true, url: 'https://example.com/' })
  })
  it('keeps http and the path', () => {
    expect(parseUrl('http://example.com/a?b=1')).toEqual({ ok: true, url: 'http://example.com/a?b=1' })
  })
  it.each([
    '', 'hello', 'not a url', 'ftp://example.com', 'example.com:8080', 'https://user:pw@example.com',
    'localhost', 'http://127.0.0.1', 'http://2130706433', 'http://169.254.169.254/latest/meta-data',
    '10.0.0.1', '172.16.0.1', '192.168.1.1', 'http://[::1]', 'db.internal', 'localhost.',
  ])('rejects %j', (input) => {
    expect(parseUrl(input).ok).toBe(false)
  })
  it('allows public addresses next to private ranges', () => {
    expect(parseUrl('172.32.0.1').ok).toBe(true)
  })
})

describe('stats', () => {
  const make = (...statuses: Status[]): Check[] => statuses.map((status, at) => ({ at, status, ms: 100 }))

  it('counts only down checks against uptime', () => {
    expect(uptime(make('online', 'slow', 'blocked', 'down'))).toBe(75)
    expect(uptime([])).toBeNull()
  })
  it('has no average when nothing answered', () => {
    expect(averageMs(make('down'))).toBeNull()
  })
  it('ignores a single failed check', () => {
    expect(incidents(make('online', 'down', 'online'))).toEqual([])
  })
  it('opens after two failures and closes on recovery', () => {
    expect(incidents(make('online', 'down', 'down', 'online'))).toEqual([{ from: 1, to: 3, reason: 'No response' }])
  })
  it('leaves a current outage open', () => {
    expect(incidents(make('online', 'down', 'down'))[0]?.to).toBeUndefined()
  })
})
