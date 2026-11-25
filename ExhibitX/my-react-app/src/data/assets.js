// Optional assets that are NOT bundled with this project because they must be real, correctly licensed images.
// Drop files in the folders below and the app detects them automatically. Nothing here is faked.
//
// 360-DEGREE PANORAMAS (Feature: Virtual Tours)
//   Put equirectangular images (2:1 ratio, at least 4096 x 2048, JPG) at:
//     my-react-app/public/panoramas/<slug>/<scene-id>.jpg
//   Example: my-react-app/public/panoramas/taj-mahal/platform.jpg
//   Register scenes (and information markers) in PANORAMA_SCENES below. Marker angles (pitch/yaw) depend on your image;
//   open the tour, look at the feature and read the angles with Pannellum's debug option (see README).
//
// HISTORICAL IMAGES (Feature: Before and After comparison)
//   Put a verified historical photograph or drawing at:
//     my-react-app/public/historical/<slug>.jpg
//   and add the caption, credit and licence to HISTORICAL_INFO below. Use public-domain or properly licensed images
//   (for example Wikimedia Commons, Library of Congress). Never label AI-generated pictures as historical photographs.

// scenes: [{ id, title, text, markers: [{ pitch, yaw, text }], links: [{ pitch, yaw, to, label }] }]
export const PANORAMA_SCENES = {
  'taj-mahal': [
    { id: 'platform', title: 'Marble platform', text: 'Stand on the plinth and look at the tomb and minarets.', markers: [], links: [] },
    { id: 'garden', title: 'Charbagh garden', text: 'The formal garden leading to the tomb.', markers: [], links: [] },
  ],
  'colosseum': [
    { id: 'arena', title: 'Arena level', text: 'Looking across the arena towards the seating.', markers: [], links: [] },
  ],
}

// { src, caption, credit, license, year }
export const HISTORICAL_INFO = {}

export const panoramaScenesFor = slug =>
  PANORAMA_SCENES[slug] || [{ id: 'main', title: 'Main view', text: '', markers: [], links: [] }]
export const panoramaUrl = (slug, sceneId) => `/panoramas/${slug}/${sceneId}.jpg`
export const historicalUrl = slug => `/historical/${slug}.jpg`

// Simple check that a file really exists (a missing file must show a placeholder, not an empty viewer).
export const imageExists = url =>
  new Promise(resolve => {
    const img = new Image()
    img.onload = () => resolve(img.naturalWidth > 0)
    img.onerror = () => resolve(false)
    img.src = url
  })
