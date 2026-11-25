import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import QRCode from 'qrcode'
import { MonumentCard, Loading } from '../components/Common'
import NarrationPlayer from '../features/voice-narration/NarrationPlayer'
import HotspotViewer from '../features/hotspots/HotspotViewer'
import TimelineView from '../features/timeline/TimelineView'
import ComparePanel from '../features/comparison/ComparePanel'
import HuntReveal from '../features/treasure-hunt/HuntReveal'
import { TIMELINE } from '../data/timeline'
import { placeUrl } from '../data/places'
import { PERSONALITIES } from '../data/personalities'
import { markHuntFound, markVisited, useProgress } from '../services/progress'
import { usePlaces } from '../services/monuments'
import { track } from '../services/analytics'
import { usePageTitle } from '../hooks/usePageTitle'
import { directionsUrl } from '../services/geo'

const TABS = [['overview', 'Overview'], ['3d', '3D and AR'], ['timeline', 'Timeline'], ['compare', 'Then and now'], ['more', 'Explore more']]

export default function MonumentPage() {
  const { slug } = useParams()
  const [params] = useSearchParams()
  const { places, live } = usePlaces()
  const place = places.find(p => p.slug === slug)
  const progress = useProgress()
  const [tab, setTab] = useState('overview')
  const [toast, setToast] = useState('')
  const [qr, setQr] = useState('')
  usePageTitle(place?.name || 'Monument')

  // Register the visit (passport stamp). If the page was opened from a QR code (?qr=1) it also counts as a treasure hunt find.
  useEffect(() => {
    if (!place) return
    const first = markVisited(place.slug)
    track('monument_view', { slug: place.slug, meta: { region: place.region, country: place.country, category: place.category }, once: true })
    if (first) setTimeout(() => setToast('Passport stamped: ' + place.name), 0)
    if (params.get('qr') === '1' && markHuntFound(place.slug)) {
      track('hunt_found', { slug: place.slug })
      setTimeout(() => setToast('Treasure hunt: you found ' + place.name + '!'), 0)
    }
  }, [place, params])

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 4000); return () => clearTimeout(t) } }, [toast])

  // QR code for this monument, using THIS website's address.
  useEffect(() => {
    if (!place) return
    let on = true
    QRCode.toDataURL(placeUrl(place.slug, { qr: true }), { width: 360, margin: 2, errorCorrectionLevel: 'M' }).then(u => on && setQr(u)).catch(() => {})
    return () => { on = false }
  }, [place])

  if (!place) {
    return live || places.length ? (
      <div className="x-wrap x-section"><div className="x-empty"><h1 className="x-h2">Monument not found</h1><p style={{ margin: '0.6rem 0 1rem' }}>We could not find “{slug}”. It may have been removed or the link may be wrong.</p><Link className="x-btn primary" to="/explore">Browse all monuments</Link></div></div>
    ) : <Loading />
  }

  const info = TIMELINE[place.slug]
  const related = places.filter(p => p.region === place.region && p.slug !== place.slug).slice(0, 3)
  const persona = PERSONALITIES.find(p => p.slug === place.slug)
  const hasHunt = Boolean(progress.hunt[place.slug])

  return (
    <>
      <section className="x-hero" aria-labelledby="mon-title" style={{ minHeight: '46vh' }}>
        <div className="x-hero-bg" style={{ backgroundImage: `url("${place.image}")`, animation: 'none' }} aria-hidden="true" />
        <div className="x-wrap x-hero-in" style={{ paddingTop: '4rem', paddingBottom: '2.2rem' }}>
          <p className="x-crumbs"><Link to="/explore">Museum</Link> / <Link to={'/explore?region=' + place.region}>{place.region}</Link> / {place.name}</p>
          <h1 className="x-title" id="mon-title">{place.name}</h1>
          <p className="x-lead" style={{ margin: '0.5rem 0 1rem' }}>{place.location} · {place.era}</p>
          <div className="x-row">
            {place.category && <span className="x-chip">{place.category}</span>}
            {place.unesco && <span className="x-chip">UNESCO World Heritage · {place.unesco}</span>}
            {progress.visited[place.slug] && <span className="x-status ok">Passport stamped</span>}
            {hasHunt && <span className="x-status ok">Hunt: found</span>}
          </div>
          <div className="x-row" style={{ marginTop: '1.1rem' }}>
            <button className="x-btn primary" onClick={() => setTab('3d')}>View in 3D / AR</button>
            <button className="x-btn" onClick={() => setTab('overview')}>🎧 Listen</button>
            {place.lat && <a className="x-btn" href={directionsUrl(place.lat, place.lng)} target="_blank" rel="noopener noreferrer">Get directions</a>}
          </div>
        </div>
      </section>

      <div className="x-wrap x-section">
        <HuntReveal place={place} />
        <div role="tablist" aria-label="Monument sections" className="x-tabs" style={{ margin: '1.2rem 0' }}>
          {TABS.map(([id, label]) => <button key={id} role="tab" id={'tab-' + id} aria-selected={tab === id} aria-controls={'panel-' + id} className="x-tab" onClick={() => setTab(id)}>{label}</button>)}
        </div>

        <div role="tabpanel" id={'panel-' + tab} aria-labelledby={'tab-' + tab}>
          {tab === 'overview' && (
            <div className="x-grid two" style={{ alignItems: 'start' }}>
              <div className="x-stack">
                <section><h2 className="x-h2">Historical overview</h2><p className="x-prose" style={{ marginTop: '0.6rem' }}>{place.blurb}</p></section>
                {place.facts?.length > 0 && (
                  <section aria-labelledby="facts"><h2 className="x-h3" id="facts">Key facts</h2>
                    <dl className="x-facts">{place.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                  </section>
                )}
                <NarrationPlayer key={place.slug} place={place} />
              </div>
              <div className="x-stack">
                <div className="x-card"><h3 className="x-h3">QR code for this monument</h3>
                  {qr && <img src={qr} alt={'QR code that opens ' + place.name + ' on this website'} style={{ width: 180, borderRadius: 10, margin: '0.7rem 0', background: '#fff' }} />}
                  <p className="x-small x-muted">Scanning opens this page on the same website and counts for the treasure hunt.</p>
                  {qr && <a className="x-btn small" download={place.slug + '-qr.png'} href={qr}>Download PNG</a>}
                </div>
                {info && <div className="x-card"><h3 className="x-h3">Then and now</h3><p className="x-muted" style={{ marginTop: '0.4rem' }}>{info.then}</p><button className="x-btn small" style={{ marginTop: '0.7rem' }} onClick={() => setTab('compare')}>See the comparison</button></div>}
              </div>
            </div>
          )}

          {tab === '3d' && (
            <div className="x-stack">
              <HotspotViewer key={place.slug} place={place} />
              <div className="x-row">
                <Link className="x-btn" to={'/ar/' + place.slug}>AR reconstruction notes</Link>
                <Link className="x-btn" to={'/disassembly/' + place.slug}>Disassembly mode</Link>
              </div>
            </div>
          )}

          {tab === 'timeline' && (
            <div><h2 className="x-h2" style={{ marginBottom: '0.8rem' }}>Timeline of {place.name}</h2>
              <p className="x-small x-muted" style={{ marginBottom: '0.8rem' }}>Dates marked “uncertain” are approximate or differ between sources.</p>
              <TimelineView events={(info?.events || []).map(e => ({ ...e, slug: place.slug, placeName: place.name }))} />
            </div>
          )}

          {tab === 'compare' && <div><h2 className="x-h2" style={{ marginBottom: '0.8rem' }}>Then and now</h2><ComparePanel place={place} /></div>}

          {tab === 'more' && (
            <div className="x-grid">
              <Link className="x-card x-card-link" to={'/tours/' + place.slug}><h3 className="x-h3">🌐 360° virtual tour</h3><p className="x-small x-muted">Look around inside {place.name}.</p></Link>
              <Link className="x-card x-card-link" to={'/quiz?slug=' + place.slug}><h3 className="x-h3">🏆 Quiz on this monument</h3><p className="x-small x-muted">Test what you learned.</p></Link>
              <Link className="x-card x-card-link" to={'/guide?slug=' + place.slug}><h3 className="x-h3">🤖 Ask the AI guide</h3><p className="x-small x-muted">Questions about {place.name}.</p></Link>
              <Link className="x-card x-card-link" to={'/preservation/' + place.slug}><h3 className="x-h3">🛡️ Preservation</h3><p className="x-small x-muted">Challenges and milestones.</p></Link>
              {place.lat && <Link className="x-card x-card-link" to={'/map?focus=' + place.slug}><h3 className="x-h3">🗺️ Show on the map</h3><p className="x-small x-muted">{place.city}, {place.country}</p></Link>}
              {persona && <Link className="x-card x-card-link" to={'/personalities/' + persona.id}><h3 className="x-h3">👑 Talk to {persona.name}</h3><p className="x-small x-muted">AI simulation (fictional).</p></Link>}
              <Link className="x-card x-card-link" to={'/trip-planner?add=' + place.slug}><h3 className="x-h3">🧭 Add to trip planner</h3><p className="x-small x-muted">Plan a visit.</p></Link>
            </div>
          )}
        </div>

        {related.length > 0 && (
          <section style={{ marginTop: '2.5rem' }} aria-labelledby="rel">
            <h2 className="x-h2" id="rel" style={{ marginBottom: '0.8rem' }}>Related monuments</h2>
            <div className="x-grid">{related.map(p => <MonumentCard key={p.slug} place={p} visited={Boolean(progress.visited[p.slug])} />)}</div>
          </section>
        )}
      </div>
      {toast && <div className="x-toast" role="status">{toast}</div>}
    </>
  )
}
