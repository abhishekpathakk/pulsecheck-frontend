export type Status = 'online' | 'slow' | 'blocked' | 'down'
export type StepName = 'DNS' | 'TCP' | 'TLS' | 'HTTP'

export interface Step {
  name: StepName
  ms: number
  ok: boolean
}

export interface CheckResult {
  url: string
  status: Status
  /** Absent when the request failed before any HTTP response. */
  code?: number
  message: string
  totalMs: number
  steps: Step[]
  at: number
}

export interface Check {
  at: number
  status: Status
  ms: number
  reason?: string
}

export interface Monitor {
  id: string
  url: string
  checks: Check[]
}

export interface Incident {
  from: number
  /** Absent while the incident is still open. */
  to?: number
  reason: string
}
