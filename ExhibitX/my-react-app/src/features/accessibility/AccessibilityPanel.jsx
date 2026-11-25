import { useEffect, useRef, useState } from 'react'
import AccessibilityControls from './AccessibilityControls'

// Floating accessibility button + dialog, available on every page. Escape closes it; focus returns to the button.
export default function AccessibilityPanel() {
  const [open, setOpen] = useState(false)
  const fab = useRef(null)
  const closeBtn = useRef(null)

  useEffect(() => {
    if (!open) return
    closeBtn.current?.focus()
    const onKey = e => { if (e.key === 'Escape') { setOpen(false); fab.current?.focus() } }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button ref={fab} className="x-a11y-fab" aria-label="Accessibility settings" aria-haspopup="dialog" onClick={() => setOpen(true)}>♿</button>
      {open && (
        <div className="x-modal-back" onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="x-modal" role="dialog" aria-modal="true" aria-labelledby="a11y-title">
            <div className="x-spread" style={{ marginBottom: '1rem' }}>
              <h2 className="x-h2" id="a11y-title">Accessibility</h2>
              <button ref={closeBtn} className="x-iconbtn" aria-label="Close accessibility settings" onClick={() => { setOpen(false); fab.current?.focus() }}>✕</button>
            </div>
            <AccessibilityControls />
          </div>
        </div>
      )}
    </>
  )
}
