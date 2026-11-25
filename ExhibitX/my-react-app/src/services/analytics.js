// Fire-and-forget visitor events sent to the backend (POST /api/events).
// These are ANONYMOUS: a random id stored in this browser, the event type and the monument slug. No names, no IP storage in the app code.
// If the backend is offline the events are simply dropped (nothing is faked or counted locally as "global" data).
import { api } from './api'

const VID_KEY = 'exhibitx.vid'
const sentOnce = new Set()
let pausedUntil = 0

function visitorId() {
  try {
    let id = localStorage.getItem(VID_KEY)
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now())
      localStorage.setItem(VID_KEY, id)
    }
    return id
  } catch { return 'anonymous' }
}

// type must be one of the server's allowed event types (see server/src/routes/events.js)
export function track(type, { slug, meta, once = false } = {}) {
  if (Date.now() < pausedUntil) return
  const key = type + ':' + (slug || '')
  if (once) { if (sentOnce.has(key)) return; sentOnce.add(key) }
  api('/api/events', { method: 'POST', body: { type, slug, meta, visitorId: visitorId() }, timeout: 5000 })
    .catch(e => { if (e.status === 0) pausedUntil = Date.now() + 60000 }) // backend down: stop trying for a minute
}
