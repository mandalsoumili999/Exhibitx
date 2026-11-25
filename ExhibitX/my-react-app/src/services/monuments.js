// Merges the built-in monuments (data/places.js) with changes made in the Admin dashboard (GET /api/monuments).
// If the backend is offline the built-in 12 monuments are used, so the museum always works.
import { useEffect, useState } from 'react'
import { PLACES } from '../data/places'
import { api, API_BASE } from './api'

let cache = null
let pending = null

const fixUrl = u => (u && u.startsWith('/uploads/') ? API_BASE + u : u)

export function mergePlaces(live) {
  if (!live) return PLACES
  const hidden = new Set(live.hidden || [])
  const merged = PLACES.filter(p => !hidden.has(p.slug)).map(p => {
    const o = live.overrides?.[p.slug]
    return o ? { ...p, ...o, image: fixUrl(o.image) || p.image, edited: true } : p
  })
  const custom = (live.custom || []).map(c => ({
    region: 'Other', country: '', city: '', category: 'Monument', facts: [], era: '', location: '', ...c,
    nameHi: c.nameHi || c.name, blurbHi: c.blurbHi || c.blurb, image: fixUrl(c.image), custom: true,
  }))
  return [...merged, ...custom]
}

function loadLive() {
  if (cache) return Promise.resolve(cache)
  if (!pending) pending = api('/api/monuments', { timeout: 8000 }).then(v => (cache = v), () => null)
  return pending
}

export const refreshMonuments = () => { cache = null; pending = null }

export function usePlaces() {
  const [places, setPlaces] = useState(() => mergePlaces(cache))
  const [live, setLive] = useState(Boolean(cache))
  useEffect(() => {
    let on = true
    loadLive().then(v => { if (on && v) { setPlaces(mergePlaces(v)); setLive(true) } })
    return () => { on = false }
  }, [])
  return { places, live }
}

export const regionsOf = places => [...new Set(places.map(p => p.region))]
