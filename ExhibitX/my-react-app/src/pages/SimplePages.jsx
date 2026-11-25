import { Link } from 'react-router-dom'
import { PageHeader } from '../components/Common'
import AccessibilityControls from '../features/accessibility/AccessibilityControls'
import AdminLogin from '../features/admin/AdminLogin'
import { useAdminSession } from '../features/admin/useAdminSession'
import AnalyticsPanel from '../features/analytics/AnalyticsPanel'
import { usePageTitle } from '../hooks/usePageTitle'

// /analytics: the same dashboard as the admin "Visitor statistics" tab. Needs an admin login.
export function AnalyticsPage() {
  usePageTitle('Visitor analytics')
  const session = useAdminSession()
  if (session.status !== 'in') return <AdminLogin session={session} title="Visitor analytics (admin)" />
  return (
    <>
      <PageHeader eyebrow="Administration and analytics" title="Visitor analytics" lead="Real events recorded by the backend. Switch on demo data to preview the dashboard." />
      <div className="x-wrap" style={{ paddingBottom: '2rem' }}><AnalyticsPanel /></div>
    </>
  )
}

export function AccessibilityPage() {
  usePageTitle('Accessibility')
  return (
    <>
      <PageHeader eyebrow="Accessibility and preservation" title="Accessibility mode" lead="Adjust ExhibitX to the way you read and navigate. Your choices are saved on this device and work on every page." />
      <div className="x-wrap x-grid two" style={{ paddingBottom: '2rem', alignItems: 'start' }}>
        <section className="x-card gold" aria-labelledby="set"><h2 className="x-h2" id="set" style={{ marginBottom: '1rem' }}>Settings</h2><AccessibilityControls /></section>
        <section className="x-card" aria-labelledby="what">
          <h2 className="x-h2" id="what">What is built in</h2>
          <ul className="x-stack" style={{ marginTop: '0.8rem' }}>
            <li>⌨ Keyboard navigation everywhere, with a “Skip to main content” link and clear focus outlines.</li>
            <li>🔊 Audio narration always has a text version, with the current sentence highlighted.</li>
            <li>🏷 Buttons, 3D viewers and maps have text labels for screen readers.</li>
            <li>🎨 High-contrast colours and larger text options.</li>
            <li>🌀 Reduced-motion option (also follows your device setting).</li>
            <li>⚠ Errors are written in plain language and announced to screen readers.</li>
            <li>📝 Every 3D hotspot is also available as a normal button list.</li>
          </ul>
          <p className="x-small x-muted" style={{ marginTop: '1rem' }}>We follow WCAG principles where practical. 3D and AR views are visual by nature, so each monument also has full text descriptions. If something is hard to use, please tell us.</p>
        </section>
      </div>
    </>
  )
}

export function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="x-wrap x-section"><div className="x-empty"><p style={{ fontSize: '2.5rem' }} aria-hidden="true">🏺</p><h1 className="x-h2">This page is not in the museum</h1><p style={{ margin: '0.6rem 0 1rem' }}>The address may be wrong, or the page may have moved.</p><div className="x-row" style={{ justifyContent: 'center' }}><Link className="x-btn primary" to="/">Go home</Link><Link className="x-btn" to="/explore">Browse monuments</Link></div></div></div>
  )
}
