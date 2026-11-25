import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/Common'
import { CATEGORIES, FEATURES, FEATURE_NOTES, featureStatus } from '../../data/features'
import { api, getStatus } from '../../services/api'
import { setFeatureFlags } from '../../hooks/useFeatureFlags'

// Every ExhibitX feature in one place: open it, see its real status, and switch it on or off for visitors.
export default function AdminFeatures({ session, goTab }) {
  const [data, setData] = useState(null)
  const [backend, setBackend] = useState(null)
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })
  const locked = session.role === 'demo' && session.demoMode === 'safe'

  useEffect(() => {
    let on = true
    Promise.all([api('/api/admin/features', { auth: true }), getStatus(true)])
      .then(([f, st]) => { if (on) { setData(f); setBackend(st) } })
      .catch(e => on && setMsg({ type: 'err', text: e.message }))
    return () => { on = false }
  }, [])

  const toggle = async (id, enabled) => {
    setBusy(id); setMsg({ type: '', text: '' })
    try {
      const r = await api('/api/admin/features/' + id, { method: 'PUT', auth: true, body: { enabled } })
      setData(d => ({ ...d, disabled: r.disabled }))
      setFeatureFlags(r.disabled)
      setMsg({ type: 'ok', text: (enabled ? 'Switched on: ' : 'Switched off: ') + FEATURES.find(f => f.id === id).title })
    } catch (e) { setMsg({ type: 'err', text: e.message }) }
    setBusy('')
  }

  // Features that have their own management screen inside this dashboard.
  const manage = { quiz: ['quiz', 'Manage questions'], analytics: ['analytics', 'View statistics'] }

  if (!data) return msg.text ? <div className="x-alert err" role="alert">{msg.text}</div> : <p className="x-muted"><span className="x-spinner" /> Loading…</p>
  return (
    <div className="x-stack">
      <h2 className="x-h2">All features</h2>
      <p className="x-muted">Open any feature, check its real status, and switch it off for visitors if you need to. You can still open a switched-off feature while signed in.</p>
      {locked && <div className="x-alert info" role="status">Demo account (safe mode): you can open every feature, but only the real admin can switch features on or off.</div>}
      {msg.text && <div className={'x-alert ' + (msg.type === 'ok' ? 'ok' : 'err')} role={msg.type === 'ok' ? 'status' : 'alert'}>{msg.text}</div>}
      {CATEGORIES.map(cat => (
        <section key={cat.id} className="x-stack" aria-labelledby={'af-' + cat.id}>
          <h3 className="x-h3" id={'af-' + cat.id}>{cat.title}</h3>
          <div className="x-stack">
            {FEATURES.filter(f => f.cat === cat.id).map(f => {
              const off = data.disabled.includes(f.id)
              const fixed = data.alwaysOn.includes(f.id)
              return (
                <div key={f.id} className="x-card">
                  <div className="x-spread" style={{ alignItems: 'center' }}>
                    <div><span aria-hidden="true">{f.icon} </span><strong>{f.n}. {f.title}</strong></div>
                    {off ? <span className="x-status bad">Switched off</span> : <StatusBadge status={featureStatus(f.id, backend)} />}
                  </div>
                  {FEATURE_NOTES[f.id] && <p className="x-small x-muted" style={{ marginTop: '0.4rem' }}>{FEATURE_NOTES[f.id]}</p>}
                  <div className="x-row" style={{ marginTop: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <Link className="x-btn small" to={f.to}>Open</Link>
                    {manage[f.id] && <button className="x-btn small" onClick={() => goTab(manage[f.id][0])}>{manage[f.id][1]}</button>}
                    {fixed
                      ? <span className="x-small x-muted">Always on</span>
                      : <button className="x-btn small" disabled={locked || busy === f.id} onClick={() => toggle(f.id, off)} aria-label={(off ? 'Switch on ' : 'Switch off ') + f.title}>{busy === f.id ? 'Saving…' : off ? 'Switch on' : 'Switch off'}</button>}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
