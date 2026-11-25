import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import AccessibilityPanel from '../features/accessibility/AccessibilityPanel'
import { track } from '../services/analytics'

// Wraps every normal page: skip link, navbar, main content, footer, accessibility button.
// On every route change we scroll to the top, move focus to the page (for screen readers) and record a page view.
export default function Layout() {
  const { pathname } = useLocation()
  const main = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
    track('page_view', { meta: { path: pathname } })
  }, [pathname])

  return (
    <div className="x-app">
      <a className="x-skip" href="#main">Skip to main content</a>
      <Navbar />
      <main id="main" className="x-main" tabIndex={-1} ref={main} style={{ outline: 'none' }}>
        <Outlet />
      </main>
      <Footer />
      <AccessibilityPanel />
    </div>
  )
}
