import { useCallback, useEffect, useState } from 'react'
import { CheckForm } from './components/CheckForm'
import { MonitorDetail } from './components/MonitorDetail'
import { MonitorList } from './components/MonitorList'
import { api, isDemo } from './data/api'
import type { Monitor } from './types'

const REFRESH_MS = 5000

export function App() {
  const [monitors, setMonitors] = useState<Monitor[] | null>(null)
  const [selectedId, setSelectedId] = useState<string>()
  const [problem, setProblem] = useState('')

  const attempt = useCallback(async (action: () => Promise<unknown>) => {
    try {
      await action()
      setMonitors(await api.listMonitors())
      setProblem('')
    } catch (error) {
      setProblem(error instanceof Error ? error.message : 'Something went wrong. Try again.')
    }
  }, [])

  useEffect(() => {
    const refresh = () => void attempt(async () => {})
    refresh()
    const timer = setInterval(refresh, REFRESH_MS)
    return () => clearInterval(timer)
  }, [attempt])

  const list = monitors ?? []
  const selected = list.find((m) => m.id === selectedId) ?? list[0]
  const downCount = list.filter((m) => m.checks.at(-1)?.status === 'down').length

  return (
    <>
      <header className="bar">
        <span className="brand">PulseCheck</span>
        {isDemo && <span className="demo">Demo: all results are sample data</span>}
      </header>
      <main>
        <CheckForm
          watched={list.map((m) => m.url)}
          onWatch={(url) => void attempt(async () => setSelectedId((await api.addMonitor(url)).id))}
        />
        <section aria-labelledby="monitors-title">
          <div className="heading">
            <h2 id="monitors-title">Your monitors</h2>
            {list.length > 0 && (
              <p className="muted">{downCount ? `${downCount} of ${list.length} down` : `None of ${list.length} down`} · last 60 checks</p>
            )}
          </div>
          {problem && <p className="notice" role="alert">{problem}</p>}
          {selected && (
            <div className="split">
              <MonitorList monitors={list} selectedId={selected.id} onSelect={setSelectedId} />
              <MonitorDetail key={selected.id} monitor={selected} onRemove={() => void attempt(() => api.removeMonitor(selected.id))} />
            </div>
          )}
          {monitors?.length === 0 && (
            <p className="empty">Nothing is being monitored. Check a website above, then choose “Check every minute”.</p>
          )}
        </section>
      </main>
    </>
  )
}
