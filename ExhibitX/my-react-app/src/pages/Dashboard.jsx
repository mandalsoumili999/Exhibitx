import { Link } from 'react-router-dom'
import { MonumentCard, PageHeader } from '../components/Common'
import { usePlaces } from '../services/monuments'
import { computeStats, useProgress } from '../services/progress'
import { FEATURES } from '../data/features'
import { usePageTitle } from '../hooks/usePageTitle'

const SHORTCUTS = ['guide', 'map', 'quiz', 'hunt', 'ar', 'timeline', 'trip', 'narration']

export default function Dashboard() {
  usePageTitle('Dashboard')
  const { places } = usePlaces()
  const progress = useProgress()
  const stats = computeStats(progress, places)
  const next = places.find(p => !progress.visited[p.slug])
  const recent = progress.recent.map(s => places.find(p => p.slug === s)).filter(Boolean).slice(0, 4)
  const pct = stats.total ? Math.round((stats.visitedCount / stats.total) * 100) : 0

  return (
    <>
      <PageHeader eyebrow="Your visit" title="Welcome to the museum" lead="Pick up where you left off, or start somewhere new." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <div className="x-grid two">
          <section className="x-card gold" aria-labelledby="pp-sum">
            <h2 className="x-h3" id="pp-sum">🛂 Passport summary</h2>
            <p className="x-prose" style={{ margin: '0.5rem 0' }}>{stats.visitedCount} of {stats.total} monuments stamped · {stats.points} points · {stats.earnedCount} badges</p>
            <div className="x-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Passport progress"><i style={{ width: pct + '%' }} /></div>
            <div className="x-row" style={{ marginTop: '0.9rem' }}>
              <Link className="x-btn small primary" to="/passport">Open passport</Link>
              <Link className="x-btn small" to="/hunt">Treasure hunt</Link>
            </div>
          </section>
          <section className="x-card" aria-labelledby="cont">
            <h2 className="x-h3" id="cont">Continue exploring</h2>
            {next ? (
              <div style={{ marginTop: '0.6rem' }}>
                <p className="x-muted">Next unvisited monument:</p>
                <p className="x-h2" style={{ margin: '0.3rem 0 0.8rem' }}>{next.name}</p>
                <Link className="x-btn primary small" to={'/place/' + next.slug}>Visit {next.name}</Link>
              </div>
            ) : <p className="x-muted" style={{ marginTop: '0.6rem' }}>You have visited every monument. Try the quiz or the treasure hunt next.</p>}
          </section>
        </div>

        <section aria-labelledby="rec">
          <h2 className="x-h2" id="rec" style={{ marginBottom: '0.8rem' }}>Recently visited</h2>
          {recent.length ? <div className="x-grid">{recent.map(p => <MonumentCard key={p.slug} place={p} visited />)}</div>
            : <div className="x-empty">Nothing yet. Open a monument and it will appear here.</div>}
        </section>

        <section aria-labelledby="short">
          <h2 className="x-h2" id="short" style={{ marginBottom: '0.8rem' }}>Feature shortcuts</h2>
          <div className="x-grid">
            {SHORTCUTS.map(id => FEATURES.find(f => f.id === id)).map(f => (
              <Link key={f.id} to={f.to} className="x-card x-card-link">
                <span style={{ fontSize: '1.5rem' }} aria-hidden="true">{f.icon}</span>
                <h3 className="x-h3" style={{ marginTop: '0.3rem' }}>{f.title}</h3>
                <p className="x-small x-muted">{f.blurb}</p>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="feat">
          <div className="x-spread"><h2 className="x-h2" id="feat">Featured monuments</h2><Link className="x-btn small" to="/explore">View all</Link></div>
          <div className="x-grid" style={{ marginTop: '0.8rem' }}>
            {places.slice(0, 4).map(p => <MonumentCard key={p.slug} place={p} visited={Boolean(progress.visited[p.slug])} />)}
          </div>
        </section>
      </div>
    </>
  )
}
