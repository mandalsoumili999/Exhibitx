import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader, PlaceSelect } from '../../components/Common'
import { imageExists, panoramaScenesFor, panoramaUrl } from '../../data/assets'
import { usePlaces } from '../../services/monuments'
import { track } from '../../services/analytics'
import { usePageTitle } from '../../hooks/usePageTitle'

// One Pannellum viewer for one scene. Pannellum is loaded only when a real panorama exists.
function PanoViewer({ place, scene, scenes, available, onScene }) {
  const box = useRef(null)
  const viewer = useRef(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await import('pannellum/build/pannellum.css')
        await import('pannellum/build/pannellum.js')
        if (cancelled || !box.current || !window.pannellum) return
        const hotSpots = [
          ...(scene.markers || []).map(m => ({ pitch: m.pitch, yaw: m.yaw, type: 'info', text: m.text })),
          ...(scene.links || []).filter(l => available[l.to]).map(l => ({ pitch: l.pitch, yaw: l.yaw, type: 'scene', text: l.label, sceneId: l.to })),
        ]
        const cfg = {
          default: { firstScene: scene.id, sceneFadeDuration: 800, autoLoad: true, showFullscreenCtrl: true, hfov: 100 },
          scenes: Object.fromEntries(scenes.filter(s => available[s.id]).map(s => [s.id, {
            title: s.title, type: 'equirectangular', panorama: panoramaUrl(place.slug, s.id),
            hotSpots: s.id === scene.id ? hotSpots : [...(s.markers || []).map(m => ({ pitch: m.pitch, yaw: m.yaw, type: 'info', text: m.text }))],
          }])),
        }
        viewer.current?.destroy()
        viewer.current = window.pannellum.viewer(box.current, cfg)
        viewer.current.on('scenechange', id => onScene(id))
        viewer.current.on('error', m => setErr(String(m)))
      } catch { setErr('The panorama viewer could not be loaded.') }
    })()
    return () => { cancelled = true; try { viewer.current?.destroy() } catch { /* already gone */ } viewer.current = null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene.id, place.slug])

  return (
    <div>
      <div ref={box} className="x-pano" role="application" aria-label={'360 degree view: ' + scene.title + '. Drag or use the arrow keys to look around.'} />
      {err && <p className="x-alert err" role="alert" style={{ marginTop: '0.6rem' }}>{err}</p>}
    </div>
  )
}

export default function TourPage() {
  usePageTitle('360° virtual tours')
  const { slug } = useParams()
  const navigate = useNavigate()
  const { places } = usePlaces()
  const place = places.find(p => p.slug === slug)
  const scenes = place ? panoramaScenesFor(place.slug) : []
  const [available, setAvailable] = useState(null) // { sceneId: boolean } once checked
  const [sceneId, setSceneId] = useState(null)

  // Check which panorama image files really exist before showing a viewer.
  useEffect(() => {
    if (!place) return
    let on = true
    Promise.all(scenes.map(s => imageExists(panoramaUrl(place.slug, s.id)).then(ok => [s.id, ok])))
      .then(a => { if (on) { setAvailable(Object.fromEntries(a)); setSceneId(null); track('tour_open', { slug: place.slug, once: true }) } })
    return () => { on = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place?.slug])

  const okScenes = scenes.filter(s => available?.[s.id])
  const current = scenes.find(s => s.id === sceneId && available?.[s.id]) || okScenes[0]

  return (
    <>
      <PageHeader eyebrow="Exploration and travel" title="360° virtual tours" lead="Look around inside heritage locations. Drag, swipe or use the arrow keys; use the fullscreen button for the best view." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <PlaceSelect places={[{ slug: '', name: 'Choose a monument…' }, ...places]} value={slug || ''} onChange={v => navigate(v ? '/tours/' + v : '/tours')} />

        {!place && (
          <div className="x-alert info">Tours need real 360° photographs (equirectangular images). Pick a monument to see which files its tour needs. See <code>src/data/assets.js</code> for the folder and naming rules.</div>
        )}

        {place && available === null && <p className="x-muted" role="status"><span className="x-spinner" /> Checking for panorama images…</p>}

        {place && available && !current && (
          <section className="x-card gold x-stack" aria-labelledby="ph">
            <p className="x-eyebrow">Placeholder · needs additional assets</p>
            <h2 className="x-h2" id="ph">No 360° panorama has been added for {place.name} yet</h2>
            <p className="x-muted">The viewer is ready, but a tour needs real images. Add equirectangular JPG files (2:1 ratio, at least 4096 × 2048 pixels) in these exact locations:</p>
            <ul className="x-stack">{scenes.map(s => <li key={s.id}><code>my-react-app/public{panoramaUrl(place.slug, s.id)}</code> <span className="x-muted">: {s.title}</span></li>)}</ul>
            <p className="x-small x-muted">Use photographs you have the right to use (your own, or openly licensed such as Wikimedia Commons with attribution). Then refresh this page. Information markers and links between scenes are added in <code>src/data/assets.js</code> (README, “360° tours”).</p>
            <Link className="x-btn small" to={'/place/' + place.slug} style={{ alignSelf: 'start' }}>Back to {place.name}</Link>
          </section>
        )}

        {place && current && (
          <div className="x-stack">
            <div className="x-tabs" role="tablist" aria-label="Tour locations">
              {okScenes.map(s => <button key={s.id} role="tab" className="x-tab" aria-selected={current.id === s.id} onClick={() => setSceneId(s.id)}>{s.title}</button>)}
            </div>
            <PanoViewer key={place.slug + current.id} place={place} scene={current} scenes={scenes} available={available} onScene={setSceneId} />
            <div className="x-card"><h2 className="x-h3">{current.title}</h2>{current.text && <p className="x-prose">{current.text}</p>}
              {current.markers?.length ? <p className="x-small x-muted">Click the information markers in the view to read about what you see.</p> : <p className="x-small x-muted">No information markers have been added to this scene yet.</p>}</div>
          </div>
        )}
      </div>
    </>
  )
}
