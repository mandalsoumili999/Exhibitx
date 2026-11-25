// Small API client for the ExhibitX backend (the Express server in /server).
//
// Local development: leave VITE_API_URL empty. Vite proxies /api to http://localhost:5000 (see vite.config.js).
// Production (Vercel): set VITE_API_URL to your Render URL, e.g. https://exhibitx-api.onrender.com
//
// Every helper returns a clear error instead of crashing the page when the backend is offline.

export const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(status, code, message) {
    super(message || code || 'Request failed')
    this.status = status // 0 means "could not reach the server"
    this.code = code
  }
}

const TOKEN_KEY = 'exhibitx.admin.token'
export const getToken = () => { try { return sessionStorage.getItem(TOKEN_KEY) } catch { return null } }
export const setToken = t => { try { t ? sessionStorage.setItem(TOKEN_KEY, t) : sessionStorage.removeItem(TOKEN_KEY) } catch { /* private mode */ } }

export async function api(path, { method = 'GET', body, form, auth = false, timeout = 60000 } = {}) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)
  const headers = {}
  if (auth) { const t = getToken(); if (t) headers.Authorization = 'Bearer ' + t }
  let payload
  if (form) payload = form // multipart: the browser sets the boundary header
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }
  let res
  try {
    res = await fetch(API_BASE + path, { method, headers, body: payload, signal: ctrl.signal })
  } catch {
    throw new ApiError(0, 'OFFLINE', 'Could not reach the ExhibitX server. Check that the backend is running and VITE_API_URL is correct.')
  } finally {
    clearTimeout(timer)
  }
  if (res.status === 204) return null
  let data = null
  try { data = await res.json() } catch { /* not JSON */ }
  if (!res.ok) throw new ApiError(res.status, data?.error, data?.message || ('Server returned ' + res.status))
  return data
}

// Cached /api/status so every page does not ask again. Returns null when the backend is unreachable.
let statusCache = { at: 0, value: null, pending: null }
export function getStatus(force = false) {
  if (!force && statusCache.pending) return statusCache.pending
  if (!force && Date.now() - statusCache.at < 30000 && statusCache.at) return Promise.resolve(statusCache.value)
  statusCache.pending = api('/api/status', { timeout: 60000 }) // free Render hosting needs up to about a minute to wake up after being idle
    .then(v => v, () => null)
    .then(v => { statusCache = { at: Date.now(), value: v, pending: null }; return v })
  return statusCache.pending
}
