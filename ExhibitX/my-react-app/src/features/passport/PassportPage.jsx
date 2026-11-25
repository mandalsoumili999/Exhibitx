import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/Common'
import { computeStats, resetProgress, useProgress } from '../../services/progress'
import { regionsOf, usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'

const fmt = ts => new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export default function PassportPage() {
  usePageTitle('Digital Heritage Passport')
  const { places } = usePlaces()
  const progress = useProgress()
  const [confirm, setConfirm] = useState(false)
  const stats = computeStats(progress, places)
  const pct = stats.total ? Math.round((stats.visitedCount / stats.total) * 100) : 0

  return (
    <>
      <PageHeader eyebrow="Learning and engagement" title="Digital Heritage Passport" lead="Every monument you open earns a stamp. Complete activities to collect badges. Your passport is saved in this browser.">
        <div className="x-stats">
          <div className="x-stat"><b>{stats.visitedCount}/{stats.total}</b><span>STAMPS</span></div>
          <div className="x-stat"><b>{stats.points}</b><span>POINTS</span></div>
          <div className="x-stat"><b>{stats.earnedCount}/{stats.badges.length}</b><span>BADGES</span></div>
          <div className="x-stat"><b>{pct}%</b><span>EXPLORED</span></div>
        </div>
      </PageHeader>

      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <section aria-labelledby="by-country">
          <h2 className="x-h2" id="by-country" style={{ marginBottom: '0.8rem' }}>Progress by country</h2>
          <div className="x-grid">
            {regionsOf(places).map(r => {
              const s = stats.byRegion[r]
              return (
                <div key={r} className="x-card">
                  <div className="x-spread"><h3 className="x-h3">{r}</h3><span className="x-small x-muted">{s.done} / {s.total}</span></div>
                  <div className="x-progress" style={{ marginTop: '0.6rem' }} role="progressbar" aria-valuenow={s.done} aria-valuemin={0} aria-valuemax={s.total} aria-label={r + ' progress'}><i style={{ width: (s.total ? (s.done / s.total) * 100 : 0) + '%' }} /></div>
                </div>
              )
            })}
          </div>
        </section>

        <section aria-labelledby="stamps">
          <h2 className="x-h2" id="stamps" style={{ marginBottom: '0.8rem' }}>Stamps</h2>
          <div className="x-grid">
            {places.map(p => {
              const at = progress.visited[p.slug]
              return (
                <Link key={p.slug} to={'/place/' + p.slug} className={'x-stamp' + (at ? ' on' : '')} aria-label={p.name + (at ? ', stamped ' + fmt(at) : ', not visited yet')}>
                  <span className="x-stamp-ring" aria-hidden="true">{at ? '✓' : '?'}</span>
                  <b>{p.name}</b>
                  <small>{at ? 'Stamped ' + fmt(at) : p.region}</small>
                </Link>
              )
            })}
          </div>
        </section>

        <section aria-labelledby="badges">
          <h2 className="x-h2" id="badges" style={{ marginBottom: '0.8rem' }}>Achievement badges</h2>
          <div className="x-grid">
            {stats.badges.map(b => (
              <div key={b.id} className={'x-card' + (b.earned ? ' gold' : '')} style={{ opacity: b.earned ? 1 : 0.6 }}>
                <p style={{ fontSize: '1.6rem' }} aria-hidden="true">{b.earned ? '🎖' : '🔒'}</p>
                <h3 className="x-h3">{b.title}</h3>
                <p className="x-small x-muted">{b.desc}</p>
                <span className={'x-status ' + (b.earned ? 'ok' : 'warn')} style={{ marginTop: '0.5rem' }}>{b.earned ? 'Earned' : 'Locked'}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="x-card" aria-labelledby="activities">
          <h2 className="x-h2" id="activities">Completed activities</h2>
          <ul className="x-stack" style={{ marginTop: '0.6rem' }}>
            <li>🔍 Treasure hunt: {stats.huntCount} of {stats.total} found · <Link to="/hunt">continue</Link></li>
            <li>🏆 Quizzes finished: {stats.quizzes}{stats.quizzes ? ' · best score ' + stats.bestPct + '%' : ''} · <Link to="/quiz">take a quiz</Link></li>
          </ul>
        </section>

        <div className="x-row">
          <button className="x-btn danger small" onClick={() => setConfirm(true)}>Reset my progress</button>
          <span className="x-small x-muted">Saved only on this device. Clearing browser data also clears it.</span>
        </div>
      </div>

      {confirm && (
        <div className="x-modal-back" onClick={e => { if (e.target === e.currentTarget) setConfirm(false) }}>
          <div className="x-modal" role="alertdialog" aria-modal="true" aria-labelledby="rs-t" aria-describedby="rs-d">
            <h2 className="x-h2" id="rs-t">Reset your progress?</h2>
            <p id="rs-d" className="x-muted" style={{ margin: '0.6rem 0 1rem' }}>This removes all stamps, treasure hunt finds, quiz results and badges from this device. This cannot be undone.</p>
            <div className="x-row"><button className="x-btn danger" onClick={() => { resetProgress(); setConfirm(false) }}>Yes, reset everything</button><button className="x-btn" onClick={() => setConfirm(false)} autoFocus>Cancel</button></div>
          </div>
        </div>
      )}
    </>
  )
}
