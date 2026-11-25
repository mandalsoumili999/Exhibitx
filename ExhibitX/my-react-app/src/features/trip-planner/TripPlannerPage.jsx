import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet'
import { PageHeader } from '../../components/Common'
import { usePlaces } from '../../services/monuments'
import { directionsUrl, formatKm, haversineKm, multiStopUrl, orderStops, routeLengthKm } from '../../services/geo'
import { usePageTitle } from '../../hooks/usePageTitle'

const SAVE_KEY = 'exhibitx.trips.v1'
const numIcon = n => new L.DivIcon({ className: 'x-pin num', html: `<span>${n}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] })
const loadTrips = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '[]') } catch { return [] } }

function Fit({ points }) {
  const map = useMap()
  useEffect(() => { if (points.length) map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 9 }) }, [points, map])
  return null
}

export default function TripPlannerPage() {
  usePageTitle('Trip planner')
  const { places } = usePlaces()
  const [params] = useSearchParams()
  const withCoords = useMemo(() => places.filter(p => typeof p.lat === 'number'), [places])
  const [picked, setPicked] = useState(() => { const a = params.get('add'); return a ? [a] : [] })
  const [plan, setPlan] = useState(null) // ordered slugs, or null until "Create"
  const [trips, setTrips] = useState(loadTrips)
  const [tripName, setTripName] = useState('')
  const [msg, setMsg] = useState('')

  const toggle = slug => { setPicked(p => (p.includes(slug) ? p.filter(s => s !== slug) : [...p, slug])); setPlan(null) }
  const selectGroup = (key, val) => { setPicked(withCoords.filter(p => p[key] === val).map(p => p.slug)); setPlan(null) }

  const stops = useMemo(() => (plan || []).map(s => withCoords.find(p => p.slug === s)).filter(Boolean), [plan, withCoords])
  const legs = stops.slice(1).map((s, i) => ({ from: stops[i], to: s, km: haversineKm(stops[i], s) }))
  const total = routeLengthKm(stops)
  const farApart = legs.some(l => l.km > 1500)

  const create = () => {
    const chosen = withCoords.filter(p => picked.includes(p.slug))
    setPlan(orderStops(chosen).map(p => p.slug))
    setMsg('')
  }
  const move = (i, d) => setPlan(pl => { const a = [...pl]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a })

  const save = () => {
    const name = tripName.trim() || 'My heritage trip'
    const next = [{ id: Date.now(), name, slugs: plan, at: Date.now() }, ...trips].slice(0, 20)
    setTrips(next)
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(next)) } catch { /* private mode */ }
    setTripName(''); setMsg('Itinerary saved on this device.')
  }
  const remove = id => { const next = trips.filter(t => t.id !== id); setTrips(next); try { localStorage.setItem(SAVE_KEY, JSON.stringify(next)) } catch { /* ignore */ } }
  const load = t => { const ok = t.slugs.filter(s => withCoords.some(p => p.slug === s)); setPicked(ok); setPlan(ok); setMsg('') }

  const countries = [...new Set(withCoords.map(p => p.country))]
  const cities = [...new Set(withCoords.map(p => p.city))]

  return (
    <>
      <PageHeader eyebrow="Exploration and travel" title="Smart heritage trip planner" lead="Pick monuments, get a suggested visiting order, and save your itinerary." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <section className="x-card" aria-labelledby="pick">
          <h2 className="x-h2" id="pick">1. Choose monuments</h2>
          <div className="x-row" style={{ margin: '0.7rem 0' }}>
            <span className="x-small x-muted">Quick select:</span>
            {countries.map(c => <button key={c} className="x-chip" onClick={() => selectGroup('country', c)}>All in {c}</button>)}
            <button className="x-chip" onClick={() => { setPicked([]); setPlan(null) }}>Clear</button>
          </div>
          <div className="x-row" style={{ marginBottom: '0.7rem' }}>
            <span className="x-small x-muted">By city:</span>
            {cities.map(c => <button key={c} className="x-chip" onClick={() => selectGroup('city', c)}>{c}</button>)}
          </div>
          <div className="x-grid">
            {withCoords.map(p => (
              <label key={p.slug} className="x-check x-card" style={{ padding: '0.5rem 0.8rem' }}>
                <input type="checkbox" checked={picked.includes(p.slug)} onChange={() => toggle(p.slug)} />
                <span><strong>{p.name}</strong><br /><span className="x-small x-muted">{p.city}, {p.country}</span></span>
              </label>
            ))}
          </div>
          <div className="x-row" style={{ marginTop: '0.9rem' }}>
            <button className="x-btn primary" onClick={create} disabled={picked.length < 2}>Create suggested order</button>
            <span className="x-small x-muted">{picked.length} selected{picked.length < 2 ? ' (choose at least 2)' : ''}</span>
          </div>
        </section>

        {stops.length > 0 && (
          <section className="x-card gold x-stack" aria-labelledby="route">
            <h2 className="x-h2" id="route">2. Your itinerary</h2>
            <div className="x-alert info">The order is suggested by always going to the nearest unvisited stop. Distances are <strong>straight-line estimates</strong> between monuments, not driving or flight times. Opening hours and ticket prices are not included: check the official site before you go.</div>
            {farApart && <div className="x-alert warn">Some stops are in different countries. You would need to fly between them; the planner does not estimate flights.</div>}
            <ol className="x-stack">
              {stops.map((s, i) => (
                <li key={s.slug} className="x-card">
                  <div className="x-spread" style={{ flexWrap: 'nowrap' }}>
                    <div><span className="x-chip on">Stop {i + 1}</span> <Link to={'/place/' + s.slug} className="x-h3" style={{ marginLeft: '0.4rem' }}>{s.name}</Link>
                      <p className="x-small x-muted">{s.city}, {s.country} · {s.era}</p>
                      {i > 0 && <p className="x-small" style={{ color: 'var(--x-gold)' }}>≈ {formatKm(legs[i - 1].km)} straight-line from {stops[i - 1].name}</p>}</div>
                    <div className="x-row" style={{ flexWrap: 'nowrap' }}>
                      <button className="x-iconbtn" aria-label={'Move ' + s.name + ' up'} onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                      <button className="x-iconbtn" aria-label={'Move ' + s.name + ' down'} onClick={() => move(i, 1)} disabled={i === stops.length - 1}>↓</button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <p><strong>Total straight-line length:</strong> ≈ {formatKm(total)}</p>
            <div className="x-mapwrap" style={{ height: '22rem' }}>
              <MapContainer center={[30, 40]} zoom={3} style={{ height: '100%', width: '100%' }}>
                <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <Fit points={stops.map(s => [s.lat, s.lng])} />
                <Polyline positions={stops.map(s => [s.lat, s.lng])} pathOptions={{ color: '#c5a059', weight: 3, dashArray: '6 8' }} />
                {stops.map((s, i) => <Marker key={s.slug} position={[s.lat, s.lng]} icon={numIcon(i + 1)}><Popup><strong>{i + 1}. {s.name}</strong><br /><a href={directionsUrl(s.lat, s.lng)} target="_blank" rel="noopener noreferrer">Directions</a></Popup></Marker>)}
              </MapContainer>
            </div>
            <div className="x-row">
              <a className="x-btn" href={multiStopUrl(stops)} target="_blank" rel="noopener noreferrer">Open route in Google Maps</a>
              <label className="x-field" style={{ flex: '1 1 12rem' }}><span className="x-sr">Itinerary name</span><input className="x-input" placeholder="Name this itinerary" value={tripName} maxLength={40} onChange={e => setTripName(e.target.value)} /></label>
              <button className="x-btn primary" onClick={save}>Save itinerary</button>
            </div>
            {msg && <p className="x-alert ok" role="status">{msg}</p>}
            <p className="x-small x-muted">Google Maps shows real travel times and routes for the mode you choose. Long multi-country routes may not open as one trip.</p>
          </section>
        )}

        <section aria-labelledby="saved">
          <h2 className="x-h2" id="saved" style={{ marginBottom: '0.7rem' }}>Saved itineraries</h2>
          {trips.length === 0 ? <div className="x-empty">No saved itineraries yet. They are stored in this browser.</div> : (
            <ul className="x-stack">
              {trips.map(t => (
                <li key={t.id} className="x-card x-spread">
                  <div><strong>{t.name}</strong><p className="x-small x-muted">{t.slugs.map(s => places.find(p => p.slug === s)?.name || s).join(' → ')}</p></div>
                  <div className="x-row"><button className="x-btn small" onClick={() => load(t)}>Open</button><button className="x-btn small danger" onClick={() => remove(t.id)} aria-label={'Delete ' + t.name}>Delete</button></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}
