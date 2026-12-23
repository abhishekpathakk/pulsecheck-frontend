import type { CheckResult, Monitor } from '../types'
import { demoApi } from './demo'

export interface Api {
  checkUrl(url: string): Promise<CheckResult>
  listMonitors(): Promise<Monitor[]>
  addMonitor(url: string): Promise<Monitor>
  removeMonitor(id: string): Promise<void>
}

/** Thrown with a message that is safe to show to the user. */
export class ApiError extends Error {}

async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null)
  if (response?.status === 204) return undefined as T
  const data = await response?.json().catch(() => null)
  if (!response?.ok) throw new ApiError(data?.error ?? 'PulseCheck can’t reach its server. Try again shortly.')
  return data as T
}

const httpApi: Api = {
  checkUrl: (url) => call('/checks', 'POST', { url }),
  listMonitors: () => call('/monitors'),
  addMonitor: (url) => call('/monitors', 'POST', { url }),
  removeMonitor: (id) => call(`/monitors/${id}`, 'DELETE'),
}

export const isDemo = import.meta.env.VITE_DEMO === 'true'
export const api = isDemo ? demoApi : httpApi
