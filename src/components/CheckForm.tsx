import { useState, type FormEvent } from 'react'
import { api, ApiError, isDemo } from '../data/api'
import { displayUrl, parseUrl } from '../lib/url'
import type { CheckResult, StepName } from '../types'
import { StatusLabel } from './StatusLabel'

const EXAMPLES = ['example.com', 'slow.example.com', 'blocked.example.com', 'down.example.com']
const STEP_TEXT: Record<StepName, string> = {
  DNS: 'Find the server', TCP: 'Connect', TLS: 'Secure the connection', HTTP: 'Get the page',
}

interface Props {
  watched: string[]
  onWatch: (url: string) => void
}

export function CheckForm({ watched, onWatch }: Props) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<CheckResult | null>(null)

  async function run(input: string) {
    const parsed = parseUrl(input)
    setError(parsed.ok ? '' : parsed.error)
    if (!parsed.ok) return
    setChecking(true)
    setResult(null)
    try {
      setResult(await api.checkUrl(parsed.url))
    } catch (problem) {
      setError(problem instanceof ApiError ? problem.message : 'The check could not run. Try again.')
    } finally {
      setChecking(false)
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    void run(text)
  }

  return (
    <section className="check" aria-labelledby="check-title">
      <h1 id="check-title">PulseCheck by Abhishek</h1>
      <form onSubmit={submit} noValidate>
        <label htmlFor="url">Website address</label>
        <div className="field">
          <input
            id="url" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false}
            placeholder="example.com" value={text} onChange={(e) => setText(e.target.value)}
            aria-invalid={!!error} aria-describedby={error ? 'url-error' : undefined}
          />
          <button className="primary" disabled={checking}>{checking ? 'Checking…' : 'Check now'}</button>
        </div>
        {error && <p id="url-error" className="error" role="alert">{error}</p>}
      </form>
      {isDemo && <p className="examples">
        Try a sample:
        {EXAMPLES.map((example) => (
          <button key={example} type="button" className="link" disabled={checking}
            onClick={() => { setText(example); void run(example) }}>
            {example}
          </button>
        ))}
      </p>}
      <div aria-live="polite">
        {result && <Result result={result} watched={watched.includes(result.url)} onWatch={() => onWatch(result.url)} />}
      </div>
    </section>
  )
}

function Result({ result, watched, onWatch }: { result: CheckResult; watched: boolean; onWatch: () => void }) {
  let start = 0
  return (
    <div className="result">
      <div className="verdict">
        <StatusLabel status={result.status} />
        <strong>{result.code ?? 'No response'}{result.code === 200 && ' OK'}{result.code === 403 && ' Forbidden'}</strong>
        <p><b>{displayUrl(result.url)}</b><br />{result.message}</p>
        <button className="secondary" onClick={onWatch} disabled={watched}>
          {watched ? 'Added to monitors' : 'Check every minute'}
        </button>
      </div>
      <ol className="steps" aria-label="Time spent in each step">
        {result.steps.map((step) => {
          const left = (start / result.totalMs) * 100
          start += step.ms
          return (
            <li key={step.name}>
              <span><b>{step.name}</b> {STEP_TEXT[step.name]}</span>
              <span className="track">
                <i className={step.ok ? '' : 'failed'} style={{ left: `${left}%`, width: `${(step.ms / result.totalMs) * 100}%` }} />
              </span>
              <span className="num">{step.ok ? `${step.ms} ms` : 'Failed'}</span>
            </li>
          )
        })}
        <li className="total"><span>Total</span><span /><span className="num">{result.totalMs} ms</span></li>
      </ol>
    </div>
  )
}
