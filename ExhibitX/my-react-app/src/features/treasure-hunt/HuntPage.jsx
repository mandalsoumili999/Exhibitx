import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/Common'
import { HUNT, HUNT_ORDER, POINTS } from '../../data/quizBank'
import { computeStats, markHuntFound, markVisited, useProgress } from '../../services/progress'
import { usePlaces } from '../../services/monuments'
import { track } from '../../services/analytics'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function HuntPage() {
  usePageTitle('QR Treasure Hunt')
  const { places } = usePlaces()
  const progress = useProgress()
  const [practice, setPractice] = useState(false)
  const stats = computeStats(progress, places)
  const order = HUNT_ORDER.map(s => places.find(p => p.slug === s)).filter(Boolean)
  const total = order.length
  const foundCount = order.filter(p => progress.hunt[p.slug]).length
  const complete = total > 0 && foundCount === total
  const next = order.find(p => !progress.hunt[p.slug])
  const hunterBadges = stats.badges.filter(b => b.id === 'hunter' || b.id === 'hunt-champion')

  const practiceFind = p => {
    if (markHuntFound(p.slug)) track('hunt_found', { slug: p.slug, meta: { practice: true } })
    markVisited(p.slug)
  }

  return (
    <>
      <PageHeader eyebrow="Learning and engagement" title="QR Treasure Hunt" lead="Read each clue, find the monument’s QR code and scan it. Every find unlocks a historical clue, a bonus question and points." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {complete && (
          <section className="x-card gold x-center" style={{ padding: '2rem 1rem' }} aria-label="Hunt complete">
            <p style={{ fontSize: '3rem' }} aria-hidden="true">🏆</p>
            <h2 className="x-title" style={{ fontSize: '2rem' }}>Hunt complete!</h2>
            <p className="x-lead" style={{ margin: '0.6rem auto' }}>You found all {total} monuments and earned {stats.points} points in total.</p>
            <div className="x-row" style={{ justifyContent: 'center' }}>{hunterBadges.filter(b => b.earned).map(b => <span key={b.id} className="x-chip on">🎖 {b.title}</span>)}</div>
            <div className="x-row" style={{ justifyContent: 'center', marginTop: '1rem' }}><Link className="x-btn primary" to="/passport">View passport</Link><Link className="x-btn" to="/quiz">Take the quiz</Link></div>
          </section>
        )}

        <div className="x-card">
          <div className="x-spread"><h2 className="x-h3">Progress: {foundCount} of {total} found</h2><span className="x-chip">{stats.points} points</span></div>
          <div className="x-progress" style={{ margin: '0.7rem 0' }} role="progressbar" aria-valuenow={foundCount} aria-valuemin={0} aria-valuemax={total} aria-label="Treasure hunt progress"><i style={{ width: (total ? (foundCount / total) * 100 : 0) + '%' }} /></div>
          <p className="x-small x-muted">{POINTS.huntFound} points for each monument found, plus {POINTS.huntChallenge} for the bonus question.</p>
          <div className="x-row" style={{ marginTop: '0.8rem' }}>
            <Link className="x-btn primary small" to="/scan">📷 Scan a QR code</Link>
            <Link className="x-btn small" to="/qr">Print QR codes</Link>
          </div>
        </div>

        <label className="x-check x-card">
          <input type="checkbox" checked={practice} onChange={e => setPractice(e.target.checked)} />
          <span><strong>Practice mode.</strong> <span className="x-muted">No QR codes handy? Turn this on to mark monuments as found with a button. Use it for demos and testing.</span></span>
        </label>

        <ol className="x-stack" aria-label="Clues">
          {order.map((p, i) => {
            const f = progress.hunt[p.slug]
            const isNext = next?.slug === p.slug
            return (
              <li key={p.slug} className={'x-card' + (f ? ' gold' : '')}>
                <div className="x-spread" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <div>
                    <p className="x-eyebrow">Clue {i + 1} · {p.region}{isNext ? ' · next' : ''}</p>
                    <p className="x-prose" style={{ margin: '0.3rem 0' }}>{HUNT[p.slug].clue}</p>
                  </div>
                  <span className={'x-status ' + (f ? 'ok' : 'warn')}>{f ? 'Found' : 'Locked'}</span>
                </div>
                {f ? (
                  <div style={{ marginTop: '0.4rem' }}>
                    <p><strong>{p.name}.</strong> <span className="x-muted">{HUNT[p.slug].reveal}</span></p>
                    <div className="x-row" style={{ marginTop: '0.5rem' }}>
                      <span className="x-chip on">+{POINTS.huntFound}{f.challenge ? ' +' + POINTS.huntChallenge : ''} points</span>
                      {!f.challenge && <Link className="x-btn small" to={'/place/' + p.slug}>Answer the bonus question</Link>}
                    </div>
                  </div>
                ) : practice && <button className="x-btn small" style={{ marginTop: '0.6rem' }} onClick={() => practiceFind(p)}>I found it (practice mode)</button>}
              </li>
            )
          })}
        </ol>
      </div>
    </>
  )
}
