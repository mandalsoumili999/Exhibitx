import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { modelUrl } from '../../data/places'

// Exploded-view viewer.
// The monument models are single meshes, so we cut the mesh into regions: every triangle goes to the first part
// whose test(x, y, z) accepts the triangle's centre (see data/disassembly.js). Parts share the original vertex data
// and only get their own index list, so this is cheap. Moving a part is then just moving its mesh.
//
// Props:
//   parts      : [{ id, offset: [x,y,z], test? }] from data/disassembly.js
//   explode    : 0..1, how far the parts are moved apart
//   selectedId : the highlighted part id (or null)
//   onSelect   : called with a part id (or null) when the visitor clicks the model
//   resetKey   : change this number to reset the camera
export default function ExplodedViewer({ place, parts, explode, selectedId, onSelect, resetKey }) {
  const mount = useRef(null)
  const api = useRef({})
  const [state, setState] = useState({ loading: true, progress: 0, error: '', counts: null })

  // Build the scene once per monument.
  useEffect(() => {
    const el = mount.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      setTimeout(() => setState(s => ({ ...s, loading: false, error: 'Your device could not start 3D graphics (WebGL).' })), 0)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    el.appendChild(renderer.domElement)
    renderer.domElement.style.display = 'block'

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 100)
    scene.add(new THREE.HemisphereLight(0xffffff, 0x555566, 1.7))
    const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(-2, 4, 3); scene.add(sun)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 1.5; controls.maxDistance = 14

    const group = new THREE.Group(); scene.add(group)
    const meshes = [] // { part, mesh }
    let raf = 0, disposed = false

    const size = () => {
      const w = el.clientWidth || 600, h = el.clientHeight || 400
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix()
    }
    size()
    const ro = new ResizeObserver(size); ro.observe(el)

    const resetCamera = () => { camera.position.set(3.4, 2.0, 4.6); controls.target.set(0, 0.35, 0); controls.update() }
    resetCamera()

    new GLTFLoader().load(modelUrl(place), gltf => {
      if (disposed) return
      gltf.scene.updateWorldMatrix(true, true)
      const counts = Object.fromEntries(parts.map(p => [p.id, 0]))
      gltf.scene.traverse(obj => {
        if (!obj.isMesh) return
        const geo = obj.geometry.clone()
        geo.applyMatrix4(obj.matrixWorld) // bake the node transforms so coordinates match data/disassembly.js
        const pos = geo.attributes.position
        const idx = geo.index ? geo.index.array : Uint32Array.from({ length: pos.count }, (_, i) => i)
        const buckets = parts.map(() => [])
        const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
        for (let t = 0; t < idx.length; t += 3) {
          a.fromBufferAttribute(pos, idx[t]); b.fromBufferAttribute(pos, idx[t + 1]); c.fromBufferAttribute(pos, idx[t + 2])
          const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3
          let k = parts.findIndex(p => p.test && p.test(x, y, z))
          if (k < 0) k = parts.length - 1 // the last part catches everything else
          buckets[k].push(idx[t], idx[t + 1], idx[t + 2])
        }
        buckets.forEach((list, k) => {
          if (!list.length) return
          const g = new THREE.BufferGeometry()
          for (const name of Object.keys(geo.attributes)) g.setAttribute(name, geo.attributes[name]) // shared, not copied
          g.setIndex(new THREE.BufferAttribute(Uint32Array.from(list), 1))
          const mat = (Array.isArray(obj.material) ? obj.material[0] : obj.material).clone()
          const mesh = new THREE.Mesh(g, mat)
          mesh.userData.partId = parts[k].id
          group.add(mesh)
          meshes.push({ part: parts[k], mesh })
          counts[parts[k].id] += list.length / 3
        })
      })
      setState({ loading: false, progress: 1, error: '', counts })
      api.current.apply?.()
    }, ev => { if (ev.total) setState(s => ({ ...s, progress: ev.loaded / ev.total })) },
    () => setState(s => ({ ...s, loading: false, error: 'The 3D model file could not be loaded.' })))

    // Click to select a part.
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2()
    let down = null
    const onDown = e => { down = [e.clientX, e.clientY] }
    const onUp = e => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return // it was a drag, not a click
      const r = renderer.domElement.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(group.children, false)[0]
      api.current.onSelect?.(hit ? hit.object.userData.partId : null)
    }
    renderer.domElement.addEventListener('pointerdown', onDown)
    renderer.domElement.addEventListener('pointerup', onUp)

    // Apply the current explode amount and highlight to the meshes.
    api.current.apply = () => {
      const t = api.current.explode ?? 0
      meshes.forEach(({ part, mesh }) => {
        mesh.position.set(part.offset[0] * t, part.offset[1] * t, part.offset[2] * t)
        const on = api.current.selectedId === part.id
        mesh.material.emissive?.setHex(on ? 0x6b4a10 : 0x000000)
      })
    }
    api.current.resetCamera = resetCamera

    const loop = () => { raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera) }
    loop()

    return () => {
      disposed = true
      cancelAnimationFrame(raf); ro.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp)
      controls.dispose()
      meshes.forEach(({ mesh }) => { mesh.geometry.dispose(); mesh.material.dispose() })
      renderer.dispose()
      el.removeChild(renderer.domElement)
      api.current = {}
    }
  }, [place, parts])

  // Keep the scene in sync with the controls on the page.
  useEffect(() => { api.current.explode = explode; api.current.selectedId = selectedId; api.current.onSelect = onSelect; api.current.apply?.() }, [explode, selectedId, onSelect])
  useEffect(() => { if (resetKey) api.current.resetCamera?.() }, [resetKey])

  return (
    <div className="x-viewer" style={{ height: '62vh' }}>
      <div ref={mount} style={{ width: '100%', height: '100%' }} role="img" aria-label={'Exploded 3D view of ' + place.name + '. Use the controls below to move the parts.'} />
      {state.loading && <div className="x-viewer-load" role="status"><span className="x-spinner" /> <span>Preparing the model {Math.round(state.progress * 100)}%</span></div>}
      {state.error && <div className="x-alert err x-viewer-msg" role="alert">{state.error}</div>}
      <div className="x-viewer-tip x-small" aria-hidden="true">Drag to rotate · scroll to zoom · click a part to select it</div>
    </div>
  )
}
