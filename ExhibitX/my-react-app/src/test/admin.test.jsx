// Admin features: the feature gate for visitors, and the "All features" admin tab (real admin vs safe demo admin).
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest'
import { cleanup, render, screen, waitFor, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import FeatureGate from '../components/FeatureGate'
import AdminFeatures from '../features/admin/AdminFeatures'
import { setFeatureFlags } from '../hooks/useFeatureFlags'
import { FEATURES } from '../data/features'

const json = (data, status = 200) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(data) })

afterEach(() => { cleanup(); sessionStorage.clear(); setFeatureFlags([]) })

describe('feature gate', () => {
  it('shows a clear message to visitors when a feature is switched off', async () => {
    setFeatureFlags(['quiz'])
    render(<MemoryRouter><FeatureGate id="quiz"><p>QUIZ PAGE</p></FeatureGate></MemoryRouter>)
    expect((await screen.findByRole('heading', { level: 1 })).textContent).toMatch(/switched off/i)
    expect(screen.queryByText('QUIZ PAGE')).toBeNull()
  })
  it('lets a signed-in admin open it, with a notice', async () => {
    setFeatureFlags(['quiz']); sessionStorage.setItem('exhibitx.admin.token', 'x')
    render(<MemoryRouter><FeatureGate id="quiz"><p>QUIZ PAGE</p></FeatureGate></MemoryRouter>)
    expect(await screen.findByText('QUIZ PAGE')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toMatch(/switched off for visitors/i)
  })
  it('shows the page normally when nothing is switched off', async () => {
    render(<MemoryRouter><FeatureGate id="quiz"><p>QUIZ PAGE</p></FeatureGate></MemoryRouter>)
    expect(await screen.findByText('QUIZ PAGE')).toBeTruthy()
  })
})

describe('admin features tab', () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn((url, opts = {}) => {
      if (url.includes('/api/admin/features/') && opts.method === 'PUT') return json({ disabled: ['quiz'] })
      if (url.includes('/api/admin/features')) return json({ ids: FEATURES.map(f => f.id), alwaysOn: ['admin', 'accessibility'], disabled: [] })
      if (url.includes('/api/status')) return json({ ok: true, ai: true, aiProvider: 'gemini', recognition: true, adminConfigured: true, storage: 'file' })
      return json({}, 404)
    })
  })

  it('lists all 20 features with an Open link each', async () => {
    render(<MemoryRouter><AdminFeatures session={{ role: 'admin' }} goTab={() => {}} /></MemoryRouter>)
    await screen.findByText(/All features/)
    await waitFor(() => expect(screen.getAllByRole('link', { name: 'Open' })).toHaveLength(20))
  })

  it('real admin can switch a feature off (sent to the server)', async () => {
    render(<MemoryRouter><AdminFeatures session={{ role: 'admin' }} goTab={() => {}} /></MemoryRouter>)
    fireEvent.click(await screen.findByRole('button', { name: /Switch off Quiz and Leaderboard/ }))
    expect(await screen.findByText(/Switched off: Quiz and Leaderboard/)).toBeTruthy()
    const put = globalThis.fetch.mock.calls.find(c => c[1]?.method === 'PUT')
    expect(put[0]).toContain('/api/admin/features/quiz'); expect(JSON.parse(put[1].body)).toEqual({ enabled: false })
  })

  it('safe demo admin sees everything but the switches are disabled', async () => {
    render(<MemoryRouter><AdminFeatures session={{ role: 'demo', demoMode: 'safe' }} goTab={() => {}} /></MemoryRouter>)
    const btn = await screen.findByRole('button', { name: /Switch off Quiz and Leaderboard/ })
    expect(btn.disabled).toBe(true)
    expect(screen.getByText(/Demo account \(safe mode\)/)).toBeTruthy()
    expect(screen.getAllByRole('link', { name: 'Open' })).toHaveLength(20)
  })
})
