import { useEffect, useState } from 'react'
import { modelUrl } from '../../data/places'
import { loadAFrame } from '../../services/aframe'

export default function AFrameScene({ place, height = '60vh' }) {
  const [ready, setReady] = useState(Boolean(typeof window !== 'undefined' && window.AFRAME))
  const [error, setError] = useState('')
  const src = modelUrl(place)

  useEffect(() => {
    if (ready) return
    let on = true
    loadAFrame().then(() => on && setReady(true)).catch(e => on && setError(e.message + ' Check your internet connection.'))
    return () => { on = false }
  }, [ready])

  if (!src) return <div className="x-alert info">This monument has no 3D model, so the immersive scene is not available.</div>
  if (error) return <div className="x-alert err" role="alert">{error}</div>
  if (!ready) return <p className="x-muted" role="status"><span className="x-spinner" /> Loading the immersive scene…</p>

  // The models are normalised to about 2 units wide, so scale 1.6 gives a monument roughly 3 m wide in the scene.
  return (
    <div className="x-aframe" style={{ height }}>
      <a-scene embedded="" vr-mode-ui="enabled: true" renderer="antialias: true; colorManagement: true" background="color: #0b1020">
        <a-sky color="#0b1020" />
        <a-light type="ambient" color="#ffffff" intensity="0.9" />
        <a-light type="directional" color="#fff2d0" intensity="1.1" position="-2 4 3" />
        <a-circle rotation="-90 0 0" radius="12" color="#1a1f2e" />
        <a-entity gltf-model={'url(' + src + ')'} position="0 1.9 -4" scale="1.6 1.6 1.6" animation="property: rotation; to: 0 360 0; loop: true; dur: 60000; easing: linear" />
        <a-entity camera="" look-controls="" wasd-controls="" position="0 1.6 0" />
      </a-scene>
      <p className="x-small x-muted x-aframe-tip">Drag to look around · WASD keys to move · tap the headset icon for VR (on supported devices).</p>
    </div>
  )
}
