import { useEffect, useMemo, useState } from 'react'
import { api } from '../../services/api'
import { usePlaces } from '../../services/monuments'

// ---- tiny SVG charts (no chart library needed) ----
function Bars({ data, label }) {
  const max = Math.max(1, ...data.map(d => d.count))
  if (!data.length) return <p className="x-muted">No data in this period.</p>
  return (
    <ul className="x-hbars" aria-label={label}>
      {data.map(d => (
        <li key={d.name}><span className="x-hbar-l">{d.name}</span><span className="x-hbar-t"><i style={{ width: (d.count / max) * 100 + '%' }} /></span><b>{d.count}</b></li>
      ))}
    </ul>
  )
}

function DayChart({ days }) {
  if (!days.length) return <p className="x-muted">No visits recorded in this period.</p>
  const max = Math.max(1, ...days.map(d => d.views)), W = 600, H = 160, bw = Math.max(2, W / days.length - 3)
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H + 24}`} role="img" aria-label={`Page views per day, highest ${max}`} style={{ width: '100%' }}>
        {days.map((d, i) => {
          const h = (d.views / max) * H, x = i * (W / days.length)
          return <g key={d.date}><title>{d.date}: {d.views} views</title><rect x={x} y={H - h} width={bw} height={h} rx="2" fill="var(--x-gold)" /></g>
        })}
        <text x="0" y={H + 16} fill="var(--x-muted)" fontSize="11">{days[0].date}</text>
        <text x={W} y={H + 16} fill="var(--x-muted)" fontSize="11" textAnchor="end">{days[days.length - 1].date}</text>
      </svg>
    </figure>
  )
}

// Sample numbers for demonstrations only. Always shown with a big "DEMO DATA" banner.
function demoData(places) {
  const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(Date.now() - (29 - i) * 864e5); return { date: d.toISOString().slice(0, 10), views: 20 + ((i * 37) % 55) } })
  return {
    totalEvents: 2840, uniqueVisitors: 412, pageViews: days.reduce((s, d) => s + d.views, 0), monumentViews: 1320, quizCompletions: 186, avgQuizPct: 71, arLaunches: 94, narrationPlays: 240, huntFinds: 128, guideQuestions: 310,
    perDay: days, topMonuments: places.slice(0, 6).map((p, i) => ({ slug: p.slug, count: 300 - i * 41 })),
    countries: [{ name: 'India', count: 760 }, { name: 'Egypt', count: 330 }, { name: 'Italy', count: 230 }], categories: [{ name: 'Mausoleum', count: 310 }, { name: 'Temple', count: 280 }, { name: 'Amphitheatre', count: 190 }],
  }
}

export default function AnalyticsPanel() {
  const { places } = usePlaces()
  const [range, setRange] = useState('30')
  const [demo, setDemo] = useState(false)
  const [state, setState] = useState({ loading: true, data: null, error: '' })

  useEffect(() => {
    let on = true
    api('/api/admin/analytics?range=' + range, { auth: true })
      .then(data => on && setState({ loading: false, data, error: '' }))
      .catch(e => on && setState({ loading: false, data: null, error: e.status === 0 ? 'The backend is not reachable, so there is no real data to show.' : e.message }))
    return () => { on = false }
  }, [range])

  const real = state.data
  const data = useMemo(() => (demo ? demoData(places) : real), [demo, real, places])
  const nameOf = slug => places.find(p => p.slug === slug)?.name || slug
  const empty = !demo && real && real.totalEvents === 0

  return (
    <div className="x-stack">
      <div className="x-spread">
        <h2 className="x-h2">Visitor analytics</h2>
        <div className="x-row">
          <label className="x-field"><span className="x-sr">Date range</span>
            <select className="x-select" value={range} onChange={e => { setState(s => ({ ...s, loading: true })); setRange(e.target.value) }} aria-label="Date range">
              <option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option><option value="all">All time</option>
            </select></label>
          <label className="x-check"><input type="checkbox" checked={demo} onChange={e => setDemo(e.target.checked)} /> Show demo data</label>
        </div>
      </div>

      {demo && <div className="x-alert warn" role="status"><strong>DEMO DATA.</strong> These numbers are made up to show how the dashboard looks. They are not real visitors.</div>}
      {!demo && state.loading && <p className="x-muted" role="status"><span className="x-spinner" /> Loading…</p>}
      {!demo && state.error && <div className="x-alert err" role="alert">{state.error}</div>}
      {empty && <div className="x-empty">No events have been recorded for this period yet. Open some monument pages while the backend is running, then refresh.</div>}

      {data && !empty && (
        <>
          <div className="x-grid">
            {[['Total events', data.totalEvents], ['Unique visitors', data.uniqueVisitors], ['Page views', data.pageViews], ['Monument views', data.monumentViews], ['Quizzes completed', data.quizCompletions], ['Average quiz score', data.avgQuizPct == null ? 'n/a' : data.avgQuizPct + '%'], ['AR launches', data.arLaunches], ['Narration plays', data.narrationPlays], ['Hunt finds', data.huntFinds], ['AI guide questions', data.guideQuestions], ['Events per visitor', data.uniqueVisitors ? (data.totalEvents / data.uniqueVisitors).toFixed(1) : 'n/a']].map(([k, v]) => (
              <div key={k} className="x-card"><p className="x-small x-muted">{k}</p><p className="x-title" style={{ fontSize: '1.8rem' }}>{v}</p></div>
            ))}
          </div>
          <section className="x-card"><h3 className="x-h3">Page views per day</h3><DayChart days={data.perDay} /></section>
          <div className="x-grid two">
            <section className="x-card"><h3 className="x-h3">Most explored monuments</h3><Bars label="Most explored monuments" data={data.topMonuments.map(t => ({ name: nameOf(t.slug), count: t.count }))} /></section>
            <section className="x-card"><h3 className="x-h3">Popular countries</h3><Bars label="Popular countries" data={data.countries} /></section>
            <section className="x-card"><h3 className="x-h3">Popular categories</h3><Bars label="Popular categories" data={data.categories} /></section>
          </div>
          {!demo && <p className="x-small x-muted">Counts come from anonymous events recorded by this site’s backend. They show use of this deployment only.</p>}
        </>
      )}
    </div>
  )
}
