// The 3D viewer used everywhere (monument page, hotspots, AR page, viewer gallery).
// Built on Google's <model-viewer>, which also provides AR:
//   * Android Chrome (ARCore)  -> WebXR / Scene Viewer
//   * iPhone / iPad Safari      -> AR Quick Look
// Features: rotate / zoom (touch + mouse), reset camera, auto-spin toggle, fullscreen, loading bar,
// error fallback, AR launch with a clear fallback message, and per-model information hotspots.
//
// Pass key={place.slug} from the parent so state resets when the monument changes.

import { useEffect, useRef, useState } from 'react'
import { modelUrl } from '../data/places'
import { track } from '../services/analytics'

const START_ORBIT = '35deg 72deg auto'

export default function ModelViewer({ place, hotspots = [], activeId = null, onSelect, height = '62vh', spinDefault = true, arScale = 'auto', showAR = true, children }) {
  const mv = useRef(null)
  const box = useRef(null)
  const src = modelUrl(place)
  const [progress, setProgress] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [spin, setSpin] = useState(spinDefault)
  const [full, setFull] = useState(false)
  const [note, setNote] = useState('')
  const [libReady, setLibReady] = useState(typeof customElements !== 'undefined' && Boolean(customElements.get('model-viewer')))

  // Load the heavy model-viewer library only when a monument with a 3D model is shown.
  useEffect(() => {
    if (!src || libReady) return
    let on = true
    import('@google/model-viewer').then(() => on && setLibReady(true)).catch(() => on && setError('The 3D engine could not be loaded. Check your internet connection and try again.'))
    return () => { on = false }
  }, [src, libReady])

  useEffect(() => {
    const el = mv.current
    if (!el) return
    const onProgress = e => setProgress(e.detail.totalProgress)
    const onLoad = () => { setLoaded(true); setProgress(1); track('model_view', { slug: place.slug, once: true }) }
    const onError = () => setError('This 3D model could not be loaded. The file may be missing or your device may not support 3D graphics (WebGL).')
    el.addEventListener('progress', onProgress)
    el.addEventListener('load', onLoad)
    el.addEventListener('error', onError)
    return () => { el.removeEventListener('progress', onProgress); el.removeEventListener('load', onLoad); el.removeEventListener('error', onError) }
  }, [src, libReady, place.slug])

  // Keep our "full" state in sync with the browser's fullscreen state (user can press Esc).
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const reset = () => {
    const el = mv.current
    if (!el) return
    el.cameraOrbit = START_ORBIT
    el.fieldOfView = 'auto'
    el.cameraTarget = 'auto auto auto'
    el.jumpCameraToGoal?.()
    setNote('Camera reset.')
  }

  const toggleFull = async () => {
    const el = box.current
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (el.requestFullscreen) await el.requestFullscreen()
      else setFull(f => !f) // iOS Safari: use the CSS fullscreen layout instead
    } catch { setFull(f => !f) }
  }

  const launchAR = async () => {
    const el = mv.current
    track('ar_launch', { slug: place.slug })
    try {
      if (!el.canActivateAR) throw new Error('no-ar')
      await el.activateAR()
    } catch {
      setNote('AR is not available on this device or browser. It works on Android phones with Chrome and ARCore, and on iPhone or iPad with Safari. You can still rotate and zoom the model here.')
    }
  }

  if (!src) {
    return (
      <div className="x-viewer x-viewer-empty" style={{ height }}>
        <div className="x-viewer-poster" style={{ backgroundImage: `url("${place.image}")` }} />
        <div className="x-alert info x-viewer-msg"><strong>No 3D model yet for {place.name}.</strong> Add a .glb file to <code>public/models</code> and set it in <code>src/data/places.js</code> (or in the Admin dashboard). Showing the photo for now.</div>
      </div>
    )
  }

  return (
    <div ref={box} className={'x-viewer' + (full ? ' full' : '')} style={full ? undefined : { height }}>
      {libReady && !error && (
        <model-viewer
          ref={mv}
          src={src}
          alt={'Interactive 3D model of ' + place.name}
          camera-controls=""
          {...(spin ? { 'auto-rotate': '' } : {})}
          auto-rotate-delay="0"
          rotation-per-second="14deg"
          camera-orbit={START_ORBIT}
          shadow-intensity="1.1"
          shadow-softness="1"
          exposure="1.1"
          interaction-prompt="auto"
          {...(showAR ? { ar: '', 'ar-modes': 'webxr scene-viewer quick-look', 'ar-scale': arScale } : {})}
          style={{ width: '100%', height: '100%', background: 'transparent', '--poster-color': 'transparent' }}
        >
          {hotspots.map(h => (
            <button
              key={h.id}
              slot={'hotspot-' + h.id}
              className={'x-hs' + (activeId === h.id ? ' active' : '')}
              data-position={h.position.join('m ') + 'm'}
              data-normal={h.normal.join(' ')}
              data-visibility-attribute="visible"
              aria-label={'Information point: ' + h.label}
              onClick={() => onSelect && onSelect(h.id)}
            >
              <span className="x-hs-dot" aria-hidden="true" />
              <span className="x-hs-label">{h.label}</span>
            </button>
          ))}
        </model-viewer>
      )}

      {!loaded && !error && (
        <div className="x-viewer-load" role="status" aria-live="polite">
          <span className="x-spinner" aria-hidden="true" />
          <span>Loading 3D model {Math.round(progress * 100)}%</span>
          <div className="x-progress"><i style={{ width: Math.round(progress * 100) + '%' }} /></div>
        </div>
      )}

      {error && (
        <div className="x-viewer-fail">
          <div className="x-viewer-poster" style={{ backgroundImage: `url("${place.image}")` }} />
          <div className="x-alert err x-viewer-msg" role="alert">{error}</div>
        </div>
      )}

      <div className="x-viewer-bar">
        <button className="x-iconbtn" onClick={reset} aria-label="Reset camera" title="Reset camera">⟲</button>
        <button className="x-iconbtn" onClick={() => setSpin(s => !s)} aria-pressed={spin} aria-label={spin ? 'Pause auto-spin' : 'Start auto-spin'} title="Auto-spin">{spin ? '⏸' : '↻'}</button>
        <button className="x-iconbtn" onClick={toggleFull} aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} title="Fullscreen">{full ? '⤡' : '⤢'}</button>
        {showAR && <button className="x-btn primary small" onClick={launchAR}>View in AR</button>}
      </div>

      <div className="x-viewer-tip x-small" aria-hidden="true">Drag to rotate · pinch or scroll to zoom</div>
      {note && <div className="x-viewer-note x-alert warn" role="status">{note} <button className="x-btn small" onClick={() => setNote('')}>OK</button></div>}
      {children}
    </div>
  )
}
