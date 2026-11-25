// Accessibility settings (WCAG-minded): larger text, high contrast, reduced motion, link underlines, strong focus ring.
// Settings are applied as data-* attributes on <html>, and the CSS in styles/theme.css reacts to them.
// Saved in localStorage. "Reduced motion" also turns on automatically if the device asks for it (prefers-reduced-motion).

import { useEffect, useMemo, useState } from 'react'
import { A11yContext, A11Y_KEY as KEY, A11Y_DEFAULTS as DEFAULTS } from './useAccessibility'

function load() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return DEFAULTS }
}

export default function AccessibilityProvider({ children }) {
  const [settings, setSettings] = useState(load)

  useEffect(() => {
    const el = document.documentElement
    el.dataset.text = settings.text
    el.dataset.contrast = settings.contrast ? 'high' : 'normal'
    el.dataset.underline = settings.underline ? 'on' : 'off'
    el.dataset.focus = settings.focus ? 'strong' : 'normal'
    const systemReduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.dataset.motion = settings.motion === 'reduce' || (settings.motion === 'auto' && systemReduce) ? 'reduce' : 'full'
    try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* private mode */ }
  }, [settings])

  const value = useMemo(() => ({
    settings,
    update: patch => setSettings(s => ({ ...s, ...patch })),
    reset: () => setSettings(DEFAULTS),
  }), [settings])

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>
}
