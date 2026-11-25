// Distance and map-link helpers. All distances are straight-line (great-circle) estimates, NOT driving or travel times.

const R = 6371 // Earth radius in km

export function haversineKm(a, b) {
  const rad = d => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export const formatKm = km => (km < 1 ? Math.round(km * 1000) + ' m' : km < 100 ? km.toFixed(1) + ' km' : Math.round(km).toLocaleString() + ' km')

// Greedy nearest-neighbour order starting from `start` (a point or the first stop). Simple and good enough for a handful of stops.
export function orderStops(stops, start) {
  if (stops.length < 2) return [...stops]
  const left = [...stops]
  const out = []
  let cur = start || left.shift()
  if (!start) out.push(cur)
  while (left.length) {
    let bi = 0, bd = Infinity
    left.forEach((s, i) => { const d = haversineKm(cur, s); if (d < bd) { bd = d; bi = i } })
    cur = left.splice(bi, 1)[0]
    out.push(cur)
  }
  return out
}

export function routeLengthKm(stops) {
  let t = 0
  for (let i = 1; i < stops.length; i++) t += haversineKm(stops[i - 1], stops[i])
  return t
}

// Opens Google Maps directions without needing an API key.
export const directionsUrl = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
export const multiStopUrl = stops => {
  if (!stops.length) return ''
  const last = stops[stops.length - 1]
  const mid = stops.slice(0, -1).map(s => `${s.lat},${s.lng}`).join('|')
  return `https://www.google.com/maps/dir/?api=1&destination=${last.lat},${last.lng}` + (mid ? `&waypoints=${encodeURIComponent(mid)}` : '')
}
