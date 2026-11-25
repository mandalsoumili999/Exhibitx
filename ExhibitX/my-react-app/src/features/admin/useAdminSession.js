import { useCallback, useEffect, useState } from 'react'
import { api, getToken, setToken } from '../../services/api'

// Admin login state. The token is a short-lived JWT kept in sessionStorage (cleared when the tab closes).
// The REAL protection is on the server: every /api/admin/* request is checked there. This hook only decides what to show.
export function useAdminSession() {
  const [state, setState] = useState({ status: getToken() ? 'checking' : 'out', error: '', role: null, demoMode: null })

  useEffect(() => {
    if (!getToken()) return
    let on = true
    api('/api/admin/me', { auth: true, timeout: 10000 })
      .then(me => on && setState({ status: 'in', error: '', role: me.role, demoMode: me.demoMode }))
      .catch(e => { if (!on) return; if (e.status === 401 || e.status === 403) setToken(null); setState({ status: e.status === 0 ? 'offline' : 'out', error: e.status === 0 ? e.message : '' }) })
    return () => { on = false }
  }, [])

  const login = useCallback(async (username, password) => {
    setState(s => ({ ...s, error: '' }))
    try {
      const r = await api('/api/auth/login', { method: 'POST', body: { username, password } })
      setToken(r.token)
      const me = await api('/api/admin/me', { auth: true, timeout: 10000 })
      setState({ status: 'in', error: '', role: me.role, demoMode: me.demoMode })
    } catch (e) {
      setState({ status: e.status === 0 ? 'offline' : 'out', error: e.status === 503 ? 'Admin is not configured on the server yet. Set ADMIN_USERNAME, ADMIN_PASSWORD and JWT_SECRET (see README).' : e.status === 401 ? 'Wrong username or password.' : e.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.' : e.message })
    }
  }, [])

  const logout = useCallback(() => { setToken(null); setState({ status: 'out', error: '', role: null, demoMode: null }) }, [])
  return { ...state, login, logout }
}
