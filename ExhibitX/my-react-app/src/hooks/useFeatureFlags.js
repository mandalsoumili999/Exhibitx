import { useEffect, useState } from 'react'
import { api } from '../services/api'

// Which features has the admin switched off? Loaded once from GET /api/features and shared by every page.
// If the backend cannot be reached, nothing is treated as switched off (the website keeps working offline).
let flags = { disabled: [], loaded: false }
let pending = null
const listeners = new Set()
const publish = next => { flags = next; listeners.forEach(fn => fn(flags)) }

export function loadFeatureFlags(force = false) {
  if (pending && !force) return pending
  pending = api('/api/features').then(r => publish({ disabled: r.disabled || [], loaded: true }), () => publish({ disabled: [], loaded: true }))
  return pending
}
export function setFeatureFlags(disabled) { publish({ disabled, loaded: true }) }

export function useFeatureFlags() {
  const [state, setState] = useState(flags)
  useEffect(() => {
    listeners.add(setState)
    if (!flags.loaded) loadFeatureFlags()
    return () => { listeners.delete(setState) }
  }, [])
  return { disabled: state.disabled, loaded: state.loaded, isOff: id => state.disabled.includes(id) }
}
