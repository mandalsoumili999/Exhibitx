import { useCallback, useEffect, useState } from 'react'
import { api } from '../../services/api'

// Backend health, a real AI connectivity test, and the log of admin actions.
export default function AdminSystem() {
  const [health, setHealth] = useState(null)
  const [log, setLog] = useState(null)
  const [err, setErr] = useState('')
  const [ai, setAi] = useState({ busy: false, result: null, error: '' })

  const load = useCallback(async () => {
    setErr('')
    try {
      const [h, a] = await Promise.all([api('/api/admin/health', { auth: true }), api('/api/admin/activity', { auth: true })])
      setHealth(h); setLog(a.entries)
    } catch (e) { setErr(e.message) }
  }, [])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  const testAi = async () => {
    setAi({ busy: true, result: null, error: '' })
    try { setAi({ busy: false, result: await api('/api/admin/ai-test', { method: 'POST', auth: true, timeout: 60000 }), error: '' }) }
    catch (e) { setAi({ busy: false, result: null, error: e.message }) }
  }

  if (err) return <div className="x-alert err" role="alert">{err}</div>
  if (!health) return <p className="x-muted"><span className="x-spinner" /> Loading…</p>
  const yes = v => (v ? 'Yes' : 'No')
  return (
    <div className="x-stack">
      <div className="x-spread"><h2 className="x-h2">System status</h2><button className="x-btn small" onClick={load}>Refresh</button></div>
      <div className={'x-alert ' + (health.ok ? 'ok' : 'err')} role="status"><strong>{health.ok ? 'Backend healthy.' : 'Backend problem.'}</strong> Storage was written and read back just now.</div>
      <div className="x-card"><ul className="x-stack">
        <li>Storage type: <strong>{health.storage.kind}</strong> · working: <strong>{yes(health.storage.ok && (health.storage.writable ?? true))}</strong></li>
        <li>Data permanence: <strong>{health.persistence}</strong></li>
        <li>Upload folder writable: <strong>{yes(health.uploadsWritable)}</strong></li>
        <li>AI key configured: <strong>{yes(health.ai.configured)}</strong>{health.ai.provider ? ' (' + health.ai.provider + ')' : ''}</li>
        <li>Server running for: <strong>{Math.round(health.uptimeSeconds / 60)} min</strong></li>
      </ul></div>

      <div className="x-card x-stack">
        <h3 className="x-h3">Test the AI connection</h3>
        <p className="x-small x-muted">Sends one tiny real request to your AI provider to prove the key and model work.</p>
        <button className="x-btn small" onClick={testAi} disabled={ai.busy || !health.ai.configured} style={{ alignSelf: 'start' }}>{ai.busy ? 'Testing…' : 'Test AI now'}</button>
        {ai.result && <div className="x-alert ok" role="status">Working: {ai.result.provider} / {ai.result.model} answered in {ai.result.ms} ms. “{ai.result.sample}”</div>}
        {ai.error && <div className="x-alert err" role="alert">{ai.error}</div>}
      </div>

      <div className="x-card x-stack">
        <h3 className="x-h3">Recent admin activity</h3>
        {log?.length ? <ul className="x-stack">{log.slice(0, 30).map((e, i) => <li key={i} className="x-small"><span className="x-muted">{new Date(e.t).toLocaleString()}</span> · {e.action}</li>)}</ul> : <p className="x-muted">Nothing recorded yet.</p>}
        <p className="x-small x-muted">Passwords and request contents are never recorded.</p>
      </div>
    </div>
  )
}
