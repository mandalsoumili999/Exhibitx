import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader, PlaceSelect } from '../../components/Common'
import ModelViewer from '../../components/ModelViewer'
import HotspotViewer from '../hotspots/HotspotViewer'
import NarrationPlayer from '../voice-narration/NarrationPlayer'
import ComparePanel from '../comparison/ComparePanel'
import AFrameScene from '../ar/AFrameScene'
import { HOTSPOTS } from '../../data/hotspots'
import { TIMELINE } from '../../data/timeline'
import { usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'

// Shared frame for pages that work on one monument: heading + monument picker + the content for the chosen monument.
// `basePath` is the route (e.g. "/viewer"); the chosen slug becomes part of the address so pages can be shared.
function PlaceFeaturePage({ basePath, eyebrow, title, lead, modelOnly = false, children }) {
  usePageTitle(title)
  const { slug } = useParams()
  const navigate = useNavigate()
  const { places } = usePlaces()
  const list = modelOnly ? places.filter(p => p.model) : places
  const place = list.find(p => p.slug === slug) || list[0]

  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} lead={lead} />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {place ? (
          <>
            <PlaceSelect places={list} value={place.slug} onChange={v => navigate(basePath + '/' + v)} />
            {children(place)}
          </>
        ) : <div className="x-empty">No monuments are available.</div>}
      </div>
    </>
  )
}

export function ViewerPage() {
  return (
    <PlaceFeaturePage basePath="/viewer" eyebrow="AR, VR and 3D" title="Interactive 3D viewer" lead="Rotate, zoom and inspect the monument. Use the buttons for reset, auto-spin, fullscreen and AR." modelOnly>
      {place => (
        <>
          <ModelViewer key={place.slug} place={place} height="68vh" />
          <div className="x-card"><h2 className="x-h3">About this model</h2>
            <p className="x-muted" style={{ marginTop: '0.4rem' }}>{place.name}: {place.blurb}</p>
            <div className="x-row" style={{ marginTop: '0.7rem' }}><Link className="x-btn small" to={'/place/' + place.slug}>Monument page</Link><Link className="x-btn small" to={'/hotspots/' + place.slug}>Information hotspots</Link><Link className="x-btn small" to={'/disassembly/' + place.slug}>Disassembly mode</Link></div>
          </div>
        </>
      )}
    </PlaceFeaturePage>
  )
}

export function HotspotsPage() {
  const count = Object.keys(HOTSPOTS).length
  return (
    <PlaceFeaturePage basePath="/hotspots" eyebrow="AR, VR and 3D" title="Information hotspots" lead={`Tap the gold points on a model to learn about its architecture. Hotspots are configured for ${count} monuments so far.`} modelOnly>
      {place => (
        <>
          <HotspotViewer key={place.slug} place={place} height="68vh" />
          <p className="x-small x-muted">Hotspots appear in the in-page 3D view. Phone AR viewers (Android Scene Viewer, iPhone Quick Look) do not display web hotspots, so use this view to read them.</p>
        </>
      )}
    </PlaceFeaturePage>
  )
}

export function NarrationPage() {
  return (
    <PlaceFeaturePage basePath="/narration" eyebrow="Accessibility and preservation" title="Hindi and English narration" lead="Listen to a monument’s story with play, pause, resume and stop. Text is highlighted as it is read.">
      {place => <NarrationPlayer key={place.slug} place={place} />}
    </PlaceFeaturePage>
  )
}

export function ComparePage() {
  return (
    <PlaceFeaturePage basePath="/compare" eyebrow="Learning and engagement" title="Before and after" lead="How each monument looked in the past and how it looks today, with its important changes and restorations.">
      {place => <ComparePanel key={place.slug} place={place} />}
    </PlaceFeaturePage>
  )
}

// ---- AR historical reconstruction ----
function useArSupport() {
  const [xr, setXr] = useState('checking')
  useEffect(() => {
    let on = true
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    if (ios) { setTimeout(() => on && setXr('quicklook'), 0); return () => { on = false } }
    if (navigator.xr?.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then(ok => on && setXr(ok ? 'webxr' : 'none')).catch(() => on && setXr('none'))
    else setTimeout(() => on && setXr('none'), 0)
    return () => { on = false }
  }, [])
  return xr
}

export function ARPage() {
  const xr = useArSupport()
  const [scale, setScale] = useState('auto')
  const [mode, setMode] = useState('model') // model | scene
  const msg = {
    checking: 'Checking what your device supports…',
    webxr: 'Your browser supports WebXR augmented reality. Tap “View in AR”.',
    quicklook: 'iPhone / iPad detected. “View in AR” opens Apple’s AR Quick Look.',
    none: 'This device or browser does not report AR support. You can still use the 3D viewer or the immersive scene below. AR works best on Android phones with Chrome (ARCore) and on iPhone / iPad with Safari.',
  }[xr]

  return (
    <PlaceFeaturePage basePath="/ar" eyebrow="AR, VR and 3D" title="AR historical reconstruction" lead="Place a monument in your own space, walk around it, and read how it compares with the original." modelOnly>
      {place => {
        const info = TIMELINE[place.slug]
        return (
          <>
            <div className={'x-alert ' + (xr === 'none' ? 'warn' : 'info')} role="status">{msg}</div>
            <div className="x-tabs" role="tablist" aria-label="View mode">
              <button role="tab" className="x-tab" aria-selected={mode === 'model'} onClick={() => setMode('model')}>AR / 3D model</button>
              <button role="tab" className="x-tab" aria-selected={mode === 'scene'} onClick={() => setMode('scene')}>Immersive scene (A-Frame)</button>
            </div>
            {mode === 'model' ? (
              <>
                <ModelViewer key={place.slug + scale} place={place} height="62vh" arScale={scale} />
                <div className="x-card">
                  <h2 className="x-h3">Placing it in your room</h2>
                  <div className="x-row" style={{ margin: '0.6rem 0' }}>
                    <div className="x-seg" role="group" aria-label="AR scale">
                      <button aria-pressed={scale === 'auto'} onClick={() => setScale('auto')}>Resizable</button>
                      <button aria-pressed={scale === 'fixed'} onClick={() => setScale('fixed')}>Fixed size</button>
                    </div>
                  </div>
                  <p className="x-small x-muted">The models are shown at a convenient tabletop or room size. This is <strong>not</strong> the monument’s real size. Walk around it and compare its proportions with the furniture and walls around you.</p>
                </div>
              </>
            ) : <AFrameScene key={place.slug} place={place} height="62vh" />}

            <div className="x-grid two">
              <div className="x-card"><h2 className="x-h3">Historical reconstruction notes</h2>
                {info ? <><p className="x-muted" style={{ marginTop: '0.5rem' }}><strong>Originally:</strong> {info.then}</p><p className="x-muted" style={{ marginTop: '0.5rem' }}><strong>Today:</strong> {info.now}</p></> : <p className="x-muted">No reconstruction notes have been written for this monument yet.</p>}
                <p className="x-small x-muted" style={{ marginTop: '0.6rem' }}>The 3D model is a scan of the monument as it stands today; it is not an artistic reconstruction of its original appearance.</p>
              </div>
              <div className="x-card"><h2 className="x-h3">Go further</h2>
                <div className="x-row" style={{ marginTop: '0.6rem' }}><Link className="x-btn small" to={'/hotspots/' + place.slug}>Hotspots</Link><Link className="x-btn small" to={'/compare/' + place.slug}>Then and now</Link><Link className="x-btn small" to={'/place/' + place.slug}>Monument page</Link></div>
              </div>
            </div>
          </>
        )
      }}
    </PlaceFeaturePage>
  )
}
