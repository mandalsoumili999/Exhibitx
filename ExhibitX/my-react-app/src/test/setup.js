// Browser features that jsdom does not have. The real browsers do have them.
import { vi } from 'vitest'

globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} }
window.matchMedia = window.matchMedia || (q => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }))
window.scrollTo = () => {}
HTMLElement.prototype.scrollIntoView = () => {}
URL.createObjectURL = URL.createObjectURL || (() => 'blob:test')
URL.revokeObjectURL = URL.revokeObjectURL || (() => {})
// Pretend the backend is offline: the app must still work in its fallback modes.
globalThis.fetch = vi.fn(() => Promise.reject(new TypeError('offline')))
// Heavy browser-only libraries are replaced by empty modules in tests (they need WebGL).
vi.mock('@google/model-viewer', () => ({}))
vi.mock('pannellum/build/pannellum.js', () => ({}))
vi.mock('pannellum/build/pannellum.css', () => ({}))

// Lazy-loaded pages can take a moment to load the first time in a cold test run.
import { configure } from '@testing-library/react'
configure({ asyncUtilTimeout: 10000 })
// jsdom never loads images. Make every image "fail to load", like a missing file in a real browser, so the
// "is there a panorama / historical photo?" checks behave as they do on a deployment without those assets.
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  configurable: true,
  get() { return this.getAttribute('src') },
  set(v) { this.setAttribute('src', v); setTimeout(() => this.onerror && this.onerror(new Event('error')), 0) },
})
