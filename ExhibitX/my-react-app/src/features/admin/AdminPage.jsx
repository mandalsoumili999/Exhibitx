import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/Common'
import AdminLogin from './AdminLogin'
import AdminMonuments from './AdminMonuments'
import AdminQuiz from './AdminQuiz'
import AdminFeatures from './AdminFeatures'
import AdminSystem from './AdminSystem'
import AnalyticsPanel from '../analytics/AnalyticsPanel'
import { useAdminSession } from './useAdminSession'
import { api } from '../../services/api'
import { usePageTitle } from '../../hooks/usePageTitle'

const TABS = [['overview', 'Overview'], ['features', 'All features'], ['monuments', 'Monuments'], ['quiz', 'Quiz questions'], ['analytics', 'Visitor statistics'], ['system', 'System']]

function Overview() {
  const [s, setS] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    let on = true
    Promise.all([api('/api/admin/analytics?range=30', { auth: true }), api('/api/status'), api('/api/monuments')])
      .then(([a, st, m]) => on && setS({ a, st, m }))
      .catch(e => on && setErr(e.message))
    return () => { on = false }
  }, [])
  if (err) return <div className="x-alert err" role="alert">{err}</div>
  if (!s) return <p className="x-muted"><span className="x-spinner" /> Loading…</p>
  return (
    <div className="x-stack">
      <h2 className="x-h2">Overview</h2>
      <div className="x-grid">
        {[['Page views (30 days)', s.a.pageViews], ['Unique visitors (30 days)', s.a.uniqueVisitors], ['Monuments added by admin', s.m.custom.length], ['Hidden built-in monuments', s.m.hidden.length], ['Edited built-in monuments', Object.keys(s.m.overrides).length]].map(([k, v]) => (
          <div key={k} className="x-card"><p className="x-small x-muted">{k}</p><p className="x-title" style={{ fontSize: '1.8rem' }}>{v}</p></div>
        ))}
      </div>
      <div className="x-card"><h3 className="x-h3">Server status</h3>
        <ul className="x-stack" style={{ marginTop: '0.5rem' }}>
          <li>AI chat: {s.st.ai ? 'configured (' + s.st.aiProvider + ')' : 'not configured (demo mode)'}</li>
          <li>Monument recognition: {s.st.recognition ? 'configured' : 'not configured'}</li>
          <li>Data storage: {s.st.storage}{s.st.storage === 'file' ? ' (on free hosting, files can be reset on redeploy; see README)' : ''}</li>
        </ul>
      </div>
    </div>
  )
}

export default function AdminPage() {
  usePageTitle('Admin dashboard')
  const session = useAdminSession()
  const [tab, setTab] = useState('overview')

  if (session.status !== 'in') return <AdminLogin session={session} />

  return (
    <>
      <PageHeader eyebrow="Administration" title="Admin dashboard" lead="Manage museum content. Every change is checked on the server.">
        <button className="x-btn small" style={{ marginTop: '0.8rem' }} onClick={session.logout}>Sign out</button>
      </PageHeader>
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {session.role === 'demo' && <div className="x-alert info" role="status"><strong>Demo admin.</strong> {session.demoMode === 'full' ? 'Full mode: everything works like the real admin.' : 'Safe mode: you can use every screen and add or edit content, but deleting, uploading and switching features off are disabled.'}</div>}
        <div className="x-tabs" role="tablist" aria-label="Admin sections">
          {TABS.map(([id, l]) => <button key={id} role="tab" className="x-tab" aria-selected={tab === id} onClick={() => setTab(id)}>{l}</button>)}
        </div>
        {tab === 'overview' && <Overview />}
        {tab === 'features' && <AdminFeatures session={session} goTab={setTab} />}
        {tab === 'monuments' && <AdminMonuments />}
        {tab === 'quiz' && <AdminQuiz />}
        {tab === 'analytics' && <AnalyticsPanel />}
        {tab === 'system' && <AdminSystem />}
      </div>
    </>
  )
}
