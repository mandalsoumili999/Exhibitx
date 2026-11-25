import { useState } from 'react'
import { PageHeader } from '../../components/Common'

// Login screen shown by /admin and /analytics when there is no valid admin session.
export default function AdminLogin({ session, title = 'Admin login' }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    await session.login(u.trim(), p)
    setBusy(false)
  }

  return (
    <>
      <PageHeader eyebrow="Administration" title={title} lead="Sign in to manage monuments, images, quiz questions and see visitor statistics." />
      <div className="x-wrap" style={{ paddingBottom: '2rem', maxWidth: '30rem' }}>
        {session.status === 'checking' && <p className="x-muted" role="status"><span className="x-spinner" /> Checking your session…</p>}
        {session.status === 'offline' && <div className="x-alert err" role="alert"><strong>Backend not reachable.</strong> The admin area needs the ExhibitX server. Start it with <code>npm run dev</code> (see README), or set VITE_API_URL to your deployed server.</div>}
        {session.status !== 'checking' && (
          <form className="x-card gold x-stack" onSubmit={submit}>
            <label className="x-field"><span>Username</span><input className="x-input" autoComplete="username" value={u} onChange={e => setU(e.target.value)} required /></label>
            <label className="x-field"><span>Password</span><input className="x-input" type="password" autoComplete="current-password" value={p} onChange={e => setP(e.target.value)} required /></label>
            {session.error && <div className="x-alert err" role="alert">{session.error}</div>}
            <button className="x-btn primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
            <p className="x-small x-muted">Admin actions are checked on the server. Hiding this page is not what protects it.</p>
          </form>
        )}
      </div>
    </>
  )
}
