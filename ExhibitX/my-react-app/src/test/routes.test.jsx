// Smoke test: every route renders without crashing while the backend is offline, and shows its main heading.
import { describe, it, expect, afterEach } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AccessibilityProvider from '../features/accessibility/AccessibilityProvider'
import App from '../App'
import { PLACES } from '../data/places'

afterEach(cleanup)

const ROUTES = [
  '/', '/dashboard', '/explore', '/features', '/place/taj-mahal', '/place/not-a-place',
  '/guide', '/guide?slug=colosseum', '/personalities', '/personalities/shah-jahan', '/recognize',
  '/viewer', '/viewer/qutub-minar', '/hotspots/taj-mahal', '/ar/colosseum', '/disassembly', '/disassembly/taj-mahal', '/disassembly/colosseum',
  '/narration', '/compare/pantheon', '/map', '/trip-planner', '/tours', '/tours/taj-mahal',
  '/quiz', '/hunt', '/scan', '/qr', '/passport', '/timeline', '/preservation', '/preservation/great-sphinx',
  '/admin', '/analytics', '/accessibility', '/nothing-here',
]

describe('routes', () => {
  for (const route of ROUTES) {
    it('renders ' + route, async () => {
      render(<MemoryRouter initialEntries={[route]}><AccessibilityProvider><App /></AccessibilityProvider></MemoryRouter>)
      await waitFor(() => expect(screen.getAllByRole('heading', { level: 1 }).length).toBeGreaterThan(0), { timeout: 8000 })
    })
  }

  it('every monument page opens', async () => {
    for (const p of PLACES) {
      const { unmount } = render(<MemoryRouter initialEntries={['/place/' + p.slug]}><AccessibilityProvider><App /></AccessibilityProvider></MemoryRouter>)
      await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: p.name })).toBeTruthy(), { timeout: 8000 })
      unmount()
    }
  })
})
