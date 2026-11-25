// A-Frame (WebGL/WebXR framework) used for an immersive "walk around the monument" scene.
// The library is loaded from a CDN only when this scene is opened, so it does not slow down the rest of the site.
// (Previously A-Frame and AR.js were loaded on EVERY page from a branch URL that could change at any time. Now the
//  version is pinned and loaded on demand.)
const AFRAME_SRC = 'https://aframe.io/releases/1.4.2/aframe.min.js'

let loader = null
export function loadAFrame() {
  if (typeof window !== 'undefined' && window.AFRAME) return Promise.resolve()
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = AFRAME_SRC
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => { loader = null; reject(new Error('A-Frame could not be downloaded.')) }
      document.head.appendChild(s)
    })
  }
  return loader
}


// AR.js (camera / GPS augmented reality for A-Frame). Pinned to a released version instead of a moving branch.
// Only the legacy GPS screens in src/legacy/Aframe.jsx and Tajmahalexplore.jsx need it.
const ARJS_SRC = 'https://cdn.jsdelivr.net/gh/AR-js-org/AR.js@3.4.5/aframe/build/aframe-ar.js'
let arLoader = null
export function loadARjs() {
  if (!arLoader) {
    arLoader = loadAFrame().then(() => new Promise((resolve, reject) => {
      const s = document.createElement('script')
      s.src = ARJS_SRC
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => { arLoader = null; reject(new Error('AR.js could not be downloaded.')) }
      document.head.appendChild(s)
    }))
  }
  return arLoader
}
