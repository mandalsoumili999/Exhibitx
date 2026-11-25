import { Link } from 'react-router-dom'
import { PageHeader } from './Common'
import { FEATURES } from '../data/features'
import { useFeatureFlags } from '../hooks/useFeatureFlags'
import { getToken } from '../services/api'

// Wraps a page. If the admin has switched the feature off, visitors see a clear message instead of the page.
// A signed-in admin can still open it (with a notice), so they can check it before switching it back on.
export default function FeatureGate({ id, children }) {
  const { isOff } = useFeatureFlags()
  if (!isOff(id)) return children
  const f = FEATURES.find(x => x.id === id)
  if (getToken()) {
    return <>
      <div className="x-wrap" style={{ paddingTop: '1rem' }}><div className="x-alert warn" role="status"><strong>Switched off for visitors.</strong> You can see this page because you are signed in as admin. Switch it back on in Admin &gt; Features.</div></div>
      {children}
    </>
  }
  return (
    <>
      <PageHeader eyebrow="Not available" title={(f?.title || 'This feature') + ' is switched off'} lead="The museum administrator has turned this feature off for now. Please check back later." />
      <div className="x-wrap" style={{ paddingBottom: '2rem' }}><Link className="x-btn" to="/features">See all features</Link></div>
    </>
  )
}
