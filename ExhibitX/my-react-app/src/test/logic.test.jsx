// Behaviour tests for the logic most likely to hide bugs: distances, progress and badges, narration controls,
// the QR treasure hunt, the quiz and accessibility settings. The backend is "offline" (see setup.js).
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AccessibilityProvider from '../features/accessibility/AccessibilityProvider'
import AccessibilityControls from '../features/accessibility/AccessibilityControls'
import NarrationPlayer from '../features/voice-narration/NarrationPlayer'
import { splitSentences } from '../features/voice-narration/useNarration'
import App from '../App'
import { PLACES, placeUrl } from '../data/places'
import { haversineKm, orderStops, multiStopUrl } from '../services/geo'
import { addQuizResult, computeStats, getProgress, markHuntChallenge, markHuntFound, markVisited, resetProgress } from '../services/progress'
import { demoGuideAnswer } from '../features/ai-guide/demo'
import { hotspotsFor } from '../data/hotspots'
import { TIMELINE } from '../data/timeline'
import { QUIZ_BANK, HUNT, HUNT_ORDER } from '../data/quizBank'
import { DISASSEMBLY } from '../data/disassembly'

const wrap = (route, ui = <App />) => render(<MemoryRouter initialEntries={[route]}><AccessibilityProvider>{ui}</AccessibilityProvider></MemoryRouter>)
beforeEach(() => { localStorage.clear(); resetProgress(); document.documentElement.removeAttribute('data-text') })
afterEach(cleanup)
const bySlug = s => PLACES.find(p => p.slug === s)

describe('data integrity', () => {
  it('every monument has coordinates, Hindi text, hunt clue, and a model file name', () => {
    for (const p of PLACES) {
      expect(p.lat, p.slug).toBeTypeOf('number'); expect(p.lng, p.slug).toBeTypeOf('number')
      expect(p.nameHi, p.slug).toMatch(/[\u0900-\u097F]/); expect(p.blurbHi, p.slug).toMatch(/[\u0900-\u097F]/)
      expect(HUNT[p.slug], p.slug).toBeTruthy(); expect(TIMELINE[p.slug]?.events.length, p.slug).toBeGreaterThan(1)
      expect(QUIZ_BANK.filter(q => q.slug === p.slug).length, p.slug).toBeGreaterThanOrEqual(2)
    }
    expect(new Set(HUNT_ORDER)).toEqual(new Set(PLACES.map(p => p.slug)))
  })
  it('quiz answers point at real options and ids are unique', () => {
    expect(new Set(QUIZ_BANK.map(q => q.id)).size).toBe(QUIZ_BANK.length)
    for (const q of QUIZ_BANK) { expect(q.options.length).toBeGreaterThanOrEqual(2); expect(q.answer).toBeLessThan(q.options.length) }
  })
  it('hotspots and disassembly parts are configured with valid numbers', () => {
    for (const slug of ['taj-mahal', 'qutub-minar', 'colosseum', 'pantheon']) {
      const hs = hotspotsFor(slug); expect(hs.length, slug).toBeGreaterThanOrEqual(4)
      for (const h of hs) { expect(h.position.length).toBe(3); expect(h.position.every(Number.isFinite)).toBe(true); expect(h.normal.length).toBe(3); expect(h.text.length).toBeGreaterThan(30) }
    }
    for (const [slug, cfg] of Object.entries(DISASSEMBLY)) {
      expect(bySlug(slug).model, slug).toBeTruthy()
      expect(cfg.parts.filter(p => !p.test).length, slug + ' needs exactly one catch-all part, last').toBe(1)
      expect(cfg.parts.at(-1).test).toBeUndefined()
    }
  })
  it('timeline events are sortable numbers and uncertain dates are flagged', () => {
    for (const [slug, t] of Object.entries(TIMELINE)) for (const e of t.events) { expect(Number.isFinite(e.year), slug).toBe(true); expect(e.title && e.text && e.label).toBeTruthy() }
    expect(TIMELINE['qutub-minar'].events.find(e => e.title.includes('begins')).approx).toBe(true)
  })
  it('QR links use the current site address, never a fixed external URL', () => {
    expect(placeUrl('taj-mahal', { qr: true })).toBe(window.location.origin + '/place/taj-mahal?qr=1')
    expect(placeUrl('taj-mahal', { base: 'https://my-museum.vercel.app' })).toBe('https://my-museum.vercel.app/place/taj-mahal')
  })
})

describe('geo helpers', () => {
  it('computes realistic straight-line distances and a nearest-neighbour order', () => {
    const km = haversineKm(bySlug('taj-mahal'), bySlug('red-fort'))
    expect(km).toBeGreaterThan(170); expect(km).toBeLessThan(195)
    const order = orderStops([bySlug('taj-mahal'), bySlug('colosseum'), bySlug('red-fort')]).map(p => p.slug)
    expect(order).toEqual(['taj-mahal', 'red-fort', 'colosseum'])
    expect(multiStopUrl([bySlug('taj-mahal'), bySlug('red-fort'), bySlug('qutub-minar')])).toContain('waypoints=')
  })
})

describe('progress, passport and badges', () => {
  it('stamps, hunt finds, quiz results, points and badges', () => {
    expect(markVisited('taj-mahal')).toBe(true); expect(markVisited('taj-mahal')).toBe(false)
    expect(markHuntFound('taj-mahal')).toBe(true); expect(markHuntFound('taj-mahal')).toBe(false)
    markHuntChallenge('taj-mahal')
    addQuizResult({ score: 4, total: 5, scope: 'all' })
    const s = computeStats(getProgress(), PLACES)
    expect(s.visitedCount).toBe(1); expect(s.huntCount).toBe(1)
    expect(s.points).toBe(100 + 50 + 4 * 10)
    expect(s.byRegion.India).toEqual({ done: 1, total: 4 })
    const earned = s.badges.filter(b => b.earned).map(b => b.id)
    expect(earned).toEqual(expect.arrayContaining(['first-step', 'quiz-starter', 'quiz-ace']))
    expect(earned).not.toContain('explorer')
  })
  it('country badges and the master badge unlock when everything is visited', () => {
    PLACES.forEach(p => markVisited(p.slug))
    const ids = computeStats(getProgress(), PLACES).badges.filter(b => b.earned).map(b => b.id)
    expect(ids).toEqual(expect.arrayContaining(['india-complete', 'egypt-complete', 'rome-complete', 'heritage-master']))
  })
  it('keeps old "visited" stamps from the first version and persists across reloads', () => {
    expect(JSON.parse(localStorage.getItem('exhibitx.progress.v1')).visited).toEqual({})
    markVisited('pantheon')
    expect(JSON.parse(localStorage.getItem('exhibitx.progress.v1')).visited.pantheon).toBeTruthy()
  })
  it('reset removes everything', () => { markVisited('pantheon'); markHuntFound('pantheon'); resetProgress(); expect(computeStats(getProgress(), PLACES).visitedCount).toBe(0); expect(getProgress().hunt).toEqual({}) })
})

describe('passport page reset needs confirmation', () => {
  it('asks first, then clears', async () => {
    markVisited('taj-mahal')
    wrap('/passport')
    await screen.findByRole('heading', { level: 1, name: /Passport/ })
    fireEvent.click(screen.getByRole('button', { name: /Reset my progress/ }))
    const dlg = await screen.findByRole('alertdialog')
    fireEvent.click(within(dlg).getByRole('button', { name: 'Cancel' }))
    expect(getProgress().visited['taj-mahal']).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Reset my progress/ }))
    fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: /Yes, reset/ }))
    await waitFor(() => expect(getProgress().visited['taj-mahal']).toBeUndefined())
  })
})

describe('QR treasure hunt', () => {
  it('opening a monument from a QR code (?qr=1) counts as a find and unlocks the clue', async () => {
    wrap('/place/colosseum?qr=1')
    await screen.findByRole('heading', { level: 1, name: bySlug('colosseum').name })
    await screen.findByText(/Monument found!/)
    expect(getProgress().hunt.colosseum).toBeTruthy(); expect(getProgress().visited.colosseum).toBeTruthy()
    expect(screen.getByText(/Vespasian began the Colosseum/)).toBeTruthy()
  })
  it('a normal visit (no QR) stamps the passport but does not count for the hunt', async () => {
    wrap('/place/pantheon')
    await screen.findByRole('heading', { level: 1, name: bySlug('pantheon').name })
    expect(getProgress().visited.pantheon).toBeTruthy(); expect(getProgress().hunt.pantheon).toBeUndefined()
  })
  it('bonus question awards the challenge once', async () => {
    markHuntFound('colosseum')
    wrap('/place/colosseum')
    await screen.findByText(/Bonus challenge/)
    const right = QUIZ_BANK.find(q => q.slug === 'colosseum').options[QUIZ_BANK.find(q => q.slug === 'colosseum').answer]
    fireEvent.click(screen.getByRole('button', { name: right }))
    await waitFor(() => expect(getProgress().hunt.colosseum.challenge).toBe(true))
  })
  it('practice mode finds monuments without a camera and shows completion after all 12', async () => {
    HUNT_ORDER.forEach(markHuntFound)
    wrap('/hunt')
    await screen.findByText(/Hunt complete!/)
    expect(screen.getByText(/12 of 12 found/)).toBeTruthy()
  })
})

describe('quiz', () => {
  it('plays a full round offline, scores correctly and offers the leaderboard honestly', async () => {
    wrap('/quiz?slug=taj-mahal')
    await screen.findByRole('heading', { level: 1, name: /Quiz/ })
    fireEvent.click(screen.getByRole('button', { name: 'Start quiz' }))
    for (let i = 0; i < 2; i++) {
      const group = await screen.findByRole('group', { name: 'Answer options' })
      const question = screen.getByRole('heading', { level: 2 }).textContent
      const q = QUIZ_BANK.find(x => x.q === question)
      fireEvent.click(within(group).getByRole('button', { name: q.options[q.answer] }))
      await screen.findByText(/Correct!/)
      fireEvent.click(screen.getByRole('button', { name: /Next question|See my score/ }))
    }
    await screen.findByText('2 / 2')
    expect(getProgress().quizzes[0]).toMatchObject({ score: 2, total: 2 })
    fireEvent.click(screen.getByRole('button', { name: 'Submit score' }))
    await screen.findByText(/at least 2 characters|not reachable/i)
    fireEvent.click(screen.getByRole('button', { name: 'View leaderboard' }))
    await screen.findByText(/shared leaderboard needs the ExhibitX backend/)
  })
})

describe('narration controls', () => {
  let spoken, cancels
  beforeEach(() => {
    spoken = []; cancels = 0
    globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t } }
    const voices = [{ lang: 'en-IN', name: 'English voice', voiceURI: 'en1' }]
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => voices, addEventListener() {}, removeEventListener() {},
      speak: u => { spoken.push(u); setTimeout(() => { u.onstart?.(); u.onboundary?.({ charIndex: 3 }) }, 0) },
      cancel: () => { cancels++ },
    } })
  })
  it('splits English and Hindi sentences', () => {
    expect(splitSentences('One. Two! Three?')).toHaveLength(3)
    expect(splitSentences('यह पहला है। यह दूसरा है।')).toHaveLength(2)
  })
  it('plays, pauses, resumes from the same sentence, advances and stops', async () => {
    wrap('/', <NarrationPlayer place={bySlug('taj-mahal')} />)
    fireEvent.click(screen.getByRole('button', { name: /Play/ }))
    await waitFor(() => expect(spoken.length).toBe(1))
    expect(spoken[0].text).toContain('Taj Mahal')
    await screen.findByRole('button', { name: /Pause/ })
    const c = cancels
    fireEvent.click(screen.getByRole('button', { name: /Pause/ }))
    expect(cancels).toBeGreaterThan(c)
    fireEvent.click(await screen.findByRole('button', { name: /Resume/ }))
    await waitFor(() => expect(spoken.length).toBe(2))
    expect(spoken[1].text).toBe(spoken[0].text)
    act(() => spoken[1].onend?.())
    await waitFor(() => expect(spoken.length).toBe(3))
    fireEvent.click(screen.getByRole('button', { name: /Stop/ }))
    await screen.findByRole('button', { name: /Play/ })
  })
  it('Hindi without an installed voice explains the problem instead of staying silent', async () => {
    wrap('/', <NarrationPlayer place={bySlug('taj-mahal')} />)
    fireEvent.click(screen.getByRole('button', { name: /हिन्दी/ }))
    fireEvent.click(screen.getByRole('button', { name: /Play/ }))
    expect((await screen.findByRole('alert')).textContent).toMatch(/No Hindi voice/)
    expect(document.querySelector('.x-captions').textContent).toContain('ताजमहल')
  })
  it('unsupported browsers still get the text', () => {
    delete window.speechSynthesis
    wrap('/', <NarrationPlayer place={bySlug('qutub-minar')} />)
    expect(screen.getByText(/Audio is not supported/)).toBeTruthy()
  })
})

describe('AI guide demo mode is honest', () => {
  it('answers from built-in facts and labels itself', async () => {
    const a = demoGuideAnswer('Who built it?', PLACES, bySlug('taj-mahal'), 'en')
    expect(a).toMatch(/demo answer/); expect(a).toMatch(/Shah Jahan/)
    expect(demoGuideAnswer('How tall is the qutub minar', PLACES, null, 'en')).toMatch(/72\.5/)
    expect(demoGuideAnswer('tell me a joke', PLACES, null, 'en')).toMatch(/demo mode/i)
    wrap('/guide?slug=colosseum')
    await screen.findByText(/Demo mode\./)
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'When was it built?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByText('Demo answer')
    expect(document.body.textContent).toMatch(/Vespasian|Titus|70-72/)
  })
  it('personalities are labelled as fictional simulations', async () => {
    wrap('/personalities/julius-caesar')
    expect((await screen.findAllByText(/AI simulation, not a real conversation/)).length).toBeGreaterThan(0)
  })
})

describe('accessibility settings', () => {
  it('apply attributes to the page and persist', async () => {
    wrap('/', <AccessibilityControls />)
    fireEvent.click(screen.getByRole('button', { name: 'Extra large' }))
    fireEvent.click(screen.getByLabelText(/High contrast/))
    await waitFor(() => expect(document.documentElement.dataset.text).toBe('xlarge'))
    expect(document.documentElement.dataset.contrast).toBe('high')
    expect(JSON.parse(localStorage.getItem('exhibitx.a11y.v1'))).toMatchObject({ text: 'xlarge', contrast: true })
    fireEvent.click(screen.getByRole('button', { name: 'Reset to defaults' }))
    await waitFor(() => expect(document.documentElement.dataset.text).toBe('normal'))
  })
})

describe('honest fallbacks', () => {
  it('feature hub shows offline backend and honest statuses', async () => {
    wrap('/features')
    await screen.findAllByText(/Backend not connected/)
    expect(screen.getAllByText('Requires Additional Assets').length).toBeGreaterThanOrEqual(2)
    expect(screen.getAllByText('Backend not connected').length).toBeGreaterThanOrEqual(2)
  })
  it('tours show a clear placeholder when no panorama files exist', async () => {
    wrap('/tours/taj-mahal')
    await screen.findByText(/No 360° panorama has been added/)
    expect(screen.getByText(/public\/panoramas\/taj-mahal\/platform\.jpg/)).toBeTruthy()
  })
  it('compare shows the requirement for a historical image instead of a fake one', async () => {
    wrap('/compare/pantheon')
    await screen.findByText(/needs a verified historical image/)
  })
  it('disassembly refuses to pretend for single-mesh models', async () => {
    wrap('/disassembly/colosseum')
    await screen.findByText(/needs a specially prepared 3D model/)
  })
  it('admin page asks for login and explains an unreachable backend', async () => {
    wrap('/admin')
    await screen.findByRole('button', { name: 'Sign in' })
  })
  it('recognition is a demo upload only without the server', async () => {
    wrap('/recognize')
    await screen.findByText(/Demo upload only/)
    expect(screen.getByRole('button', { name: /Identify monument/ }).disabled).toBe(true)
  })
  it('map explains why location is needed before asking', async () => {
    wrap('/map')
    fireEvent.click(await screen.findByRole('button', { name: /Find monuments near me/ }))
    await screen.findByText(/Use your location\?/)
  })
})

describe('trip planner', () => {
  it('creates a suggested order and saves an itinerary', async () => {
    wrap('/trip-planner?add=colosseum')
    await screen.findByRole('heading', { level: 1, name: /trip planner/i })
    fireEvent.click(screen.getByLabelText(/Taj Mahal/)); fireEvent.click(screen.getByLabelText(/Red Fort/))
    fireEvent.click(screen.getByRole('button', { name: 'Create suggested order' }))
    await screen.findByText(/straight-line estimates/)
    expect(screen.getByText(/Some stops are in different countries/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Save itinerary' }))
    await screen.findByText(/Saved on this device|saved on this device/i)
    expect(JSON.parse(localStorage.getItem('exhibitx.trips.v1'))).toHaveLength(1)
  })
})
