import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { PageHeader } from '../../components/Common'
import { usePlaces } from '../../services/monuments'
import { directionsUrl, formatKm, haversineKm } from '../../services/geo'
import { track } from '../../services/analytics'
import { usePageTitle } from '../../hooks/usePageTitle'

// A simple gold pin drawn with CSS (avoids the broken default marker images that bundlers cause).
const pin = new L.DivIcon({ className: 'x-pin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 26], popupAnchor: [0, -24] })

// Moves the map when `target` changes: { center: [lat, lng], zoom } or { bounds }.
function Mover({ target }) {
  const map = useMap()
  useEffect(() => {
    if (!target) return
    if (target.bounds) map.fitBounds(target.bounds, { padding: [40, 40], maxZoom: 6 })
    else map.flyTo(target.center, target.zoom, { duration: 1.2 })
  }, [target, map])
  return null
}

export default function MapPage() {
  usePageTitle('Heritage map')
  const { places } = usePlaces()
  const [params] = useSearchParams()
  const [region, setRegion] = useState('all')
  const [explain, setExplain] = useState(false)
  const [loc, setLoc] = useState(null) // { lat, lng, accuracy }
  const [geoState, setGeoState] = useState({ status: 'idle', message: '' }) // idle | asking | ok | error
  const [focus, setFocus] = useState(params.get('focus') || '')

  const withCoords = useMemo(() => places.filter(p => typeof p.lat === 'number' && typeof p.lng === 'number'), [places])
  const shown = useMemo(() => withCoords.filter(p => region === 'all' || p.region === region), [withCoords, region])
  const bounds = useMemo(() => (shown.length ? L.latLngBounds(shown.map(p => [p.lat, p.lng])) : null), [shown])

  const focused = withCoords.find(p => p.slug === focus)
  // `target` must keep the same identity between renders, otherwise the map would fly again on every render.
  const located = geoState.status === 'ok'
  const target = useMemo(() => (loc && located && !focused ? { center: [loc.lat, loc.lng], zoom: 12 }
    : focused ? { center: [focused.lat, focused.lng], zoom: 14 }
      : bounds ? { bounds } : null), [loc, located, focused, bounds])

  const nearby = useMemo(() => (loc ? withCoords.map(p => ({ p, km: haversineKm(loc, p) })).sort((a, b) => a.km - b.km) : []), [loc, withCoords])

  const locate = () => {
    setExplain(false)
    if (!('geolocation' in navigator)) { setGeoState({ status: 'error', message: 'This browser does not support location.' }); return }
    if (!window.isSecureContext) { setGeoState({ status: 'error', message: 'Location only works on a secure (HTTPS) website or on localhost. Open the deployed https address.' }); return }
    setGeoState({ status: 'asking', message: '' })
    navigator.geolocation.getCurrentPosition(
      pos => { setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }); setGeoState({ status: 'ok', message: '' }); setFocus(''); track('map_open', { meta: { located: true } }) },
      err => setGeoState({ status: 'error', message: err.code === 1 ? 'Location permission was denied, so nearby monuments cannot be shown. You can still explore the map by hand, or allow location in your browser’s site settings and try again.' : err.code === 2 ? 'Your position could not be determined. Check that location services are on.' : 'Finding your location took too long. Please try again.' }),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
    )
  }

  const regions = [...new Set(withCoords.map(p => p.region))]

  return (
    <>
      <PageHeader eyebrow="Exploration and travel" title="Heritage map" lead="See where each monument is, open its page, get directions and find monuments near you." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <div className="x-row">
          <div className="x-tabs" role="group" aria-label="Filter by country">
            {['all', ...regions].map(r => <button key={r} className="x-tab" aria-selected={region === r} onClick={() => { setRegion(r); setFocus('') }}>{r === 'all' ? 'All' : r}</button>)}
          </div>
          <button className="x-btn primary small" onClick={() => setExplain(true)} disabled={geoState.status === 'asking'}>{geoState.status === 'asking' ? 'Locating…' : '📍 Find monuments near me'}</button>
        </div>

        {geoState.status === 'error' && <div className="x-alert err" role="alert">{geoState.message}</div>}

        <div className="x-mapwrap">
          <MapContainer center={[30, 40]} zoom={3} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Mover target={target} />
            {shown.map(p => (
              <Marker key={p.slug} position={[p.lat, p.lng]} icon={pin} title={p.name}>
                <Popup>
                  <strong>{p.name}</strong><br />
                  <span>{p.location}</span>
                  <p style={{ margin: '0.4rem 0', maxWidth: 220 }}>{p.blurb.length > 120 ? p.blurb.slice(0, 118) + '…' : p.blurb}</p>
                  <Link to={'/place/' + p.slug}>Open details</Link>{' · '}
                  <a href={directionsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer">Directions</a>
                </Popup>
              </Marker>
            ))}
            {loc && <><CircleMarker center={[loc.lat, loc.lng]} radius={8} pathOptions={{ color: '#2f6bff', fillColor: '#2f6bff', fillOpacity: 1 }}><Popup>You are here</Popup></CircleMarker>{loc.accuracy < 5000 && <Circle center={[loc.lat, loc.lng]} radius={loc.accuracy} pathOptions={{ color: '#2f6bff', weight: 1, fillOpacity: 0.1 }} />}</>}
          </MapContainer>
        </div>
        <p className="x-small x-muted">Map data © OpenStreetMap contributors. Locations are approximate. Distances shown are straight-line, not travel distances.</p>

        {geoState.status === 'ok' && nearby.length > 0 && (
          <section className="x-card gold" aria-labelledby="near">
            <h2 className="x-h3" id="near">Nearest monuments</h2>
            {nearby[0].km > 300 && <p className="x-alert info" style={{ margin: '0.6rem 0' }}>No museum monuments are close to you. The nearest is {formatKm(nearby[0].km)} away.</p>}
            <ul className="x-stack" style={{ marginTop: '0.6rem' }}>
              {nearby.slice(0, 3).map(({ p, km }) => <li key={p.slug} className="x-spread"><span><Link to={'/place/' + p.slug}>{p.name}</Link> <span className="x-muted">· {p.city}</span></span><span className="x-chip">{formatKm(km)} away</span></li>)}
            </ul>
          </section>
        )}

        <section aria-labelledby="all">
          <h2 className="x-h3" id="all" style={{ marginBottom: '0.6rem' }}>All locations</h2>
          <ul className="x-grid">
            {shown.map(p => (
              <li key={p.slug} className="x-card">
                <h3 className="x-h3">{p.name}</h3>
                <p className="x-small x-muted">{p.city}, {p.country}</p>
                <div className="x-row" style={{ marginTop: '0.5rem' }}>
                  <button className="x-btn small" onClick={() => setFocus(p.slug)}>Show on map</button>
                  <a className="x-btn small" href={directionsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer">Directions</a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {explain && (
        <div className="x-modal-back" onClick={e => { if (e.target === e.currentTarget) setExplain(false) }}>
          <div className="x-modal" role="dialog" aria-modal="true" aria-labelledby="loc-t">
            <h2 className="x-h2" id="loc-t">Use your location?</h2>
            <p className="x-muted" style={{ margin: '0.6rem 0' }}>ExhibitX will ask your browser for your position once, only to show your spot on the map and sort monuments by distance. Your location is not sent to our server or stored. You can say no and still explore the map manually.</p>
            <div className="x-row"><button className="x-btn primary" onClick={locate}>Continue</button><button className="x-btn" onClick={() => setExplain(false)} autoFocus>Not now</button></div>
          </div>
        </div>
      )}
    </>
  )
}
