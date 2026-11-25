import { useSearchParams } from 'react-router-dom'
import { MonumentCard, PageHeader } from '../components/Common'
import { regionsOf, usePlaces } from '../services/monuments'
import { useProgress } from '../services/progress'
import { usePageTitle } from '../hooks/usePageTitle'

export default function Explore() {
  usePageTitle('Explore the museum')
  const { places, live } = usePlaces()
  const progress = useProgress()
  const [params, setParams] = useSearchParams()
  const region = params.get('region') || 'all'
  const q = params.get('q') || ''
  const only3d = params.get('3d') === '1'

  const set = (k, v) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }) }

  const list = places.filter(p => {
    if (region !== 'all' && p.region !== region) return false
    if (only3d && !p.model) return false
    const hay = (p.name + ' ' + p.location + ' ' + p.era + ' ' + (p.category || '') + ' ' + (p.country || '')).toLowerCase()
    return hay.includes(q.trim().toLowerCase())
  })

  return (
    <>
      <PageHeader eyebrow="The museum" title="Explore the monuments" lead="Choose a monument to see it in 3D, hear its story, read its timeline and launch it in AR.">
        {live && <p className="x-small x-muted" style={{ marginTop: '0.5rem' }}>Includes changes from the admin dashboard.</p>}
      </PageHeader>
      <div className="x-wrap">
        <div className="x-row" style={{ marginBottom: '1.2rem' }}>
          <label className="x-field" style={{ flex: '1 1 16rem' }}>
            <span>Search by name, place or era</span>
            <input className="x-input" type="search" value={q} onChange={e => set('q', e.target.value)} placeholder="e.g. Mughal, Rome, temple" />
          </label>
          <div role="group" aria-label="Filter by country" className="x-tabs">
            {['all', ...regionsOf(places)].map(r => (
              <button key={r} className="x-tab" aria-selected={region === r} onClick={() => set('region', r === 'all' ? '' : r)}>{r === 'all' ? 'All' : r}</button>
            ))}
          </div>
          <label className="x-check"><input type="checkbox" checked={only3d} onChange={e => set('3d', e.target.checked ? '1' : '')} /> Only with 3D model</label>
        </div>

        <p className="x-small x-muted" role="status" aria-live="polite" style={{ marginBottom: '0.8rem' }}>{list.length} of {places.length} monuments shown</p>
        {list.length === 0
          ? <div className="x-empty">No monuments match your search. Try another word or clear the filters.</div>
          : <div className="x-grid">{list.map(p => <MonumentCard key={p.slug} place={p} visited={Boolean(progress.visited[p.slug])} />)}</div>}
      </div>
    </>
  )
}
