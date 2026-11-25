import { useEffect, useState } from 'react'
import { getStatus } from '../services/api'

// Returns { status, loading }. status is the /api/status object, or null when the backend cannot be reached.
export function useBackendStatus() {
  const [state, setState] = useState({ status: null, loading: true })
  useEffect(() => {
    let on = true
    getStatus().then(status => on && setState({ status, loading: false }))
    return () => { on = false }
  }, [])
  return state
}
