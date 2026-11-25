import { createContext, useContext } from 'react'

export const A11Y_KEY = 'exhibitx.a11y.v1'
export const A11Y_DEFAULTS = { text: 'normal', contrast: false, motion: 'auto', underline: false, focus: false, captions: true }

export const A11yContext = createContext({ settings: A11Y_DEFAULTS, update: () => {}, reset: () => {} })
export const useAccessibility = () => useContext(A11yContext)
