// The 20 ExhibitX features, grouped into categories for the Feature Hub.
// `status` is computed honestly from what is really configured (see featureStatus below).

export const STATUS = {
  available: { label: 'Available', tone: 'ok' },
  demo: { label: 'Demo Mode', tone: 'warn' },
  api: { label: 'Requires API Configuration', tone: 'warn' },
  assets: { label: 'Requires Additional Assets', tone: 'warn' },
  partial: { label: 'Partial: needs more 3D assets', tone: 'warn' },
  offline: { label: 'Backend not connected', tone: 'bad' },
}

export const CATEGORIES = [
  { id: 'ai', title: 'AI Experiences', blurb: 'Ask questions, talk to history and identify monuments.' },
  { id: 'immersive', title: 'AR, VR and 3D Experiences', blurb: 'Inspect, place and take apart monuments in 3D.' },
  { id: 'learn', title: 'Learning and Engagement', blurb: 'Quizzes, hunts, timelines and your passport.' },
  { id: 'travel', title: 'Exploration and Travel', blurb: 'Maps, tours and trip planning.' },
  { id: 'admin', title: 'Administration and Analytics', blurb: 'Manage content and understand visitors.' },
  { id: 'access', title: 'Accessibility and Preservation', blurb: 'A museum for everyone, and for the future.' },
]

export const FEATURES = [
  { n: 1, id: 'guide', cat: 'ai', icon: '🤖', title: 'AI Museum Guide', to: '/guide', blurb: 'Chat with a virtual guide about any monument, in English or Hindi.' },
  { n: 2, id: 'narration', cat: 'access', icon: '🎧', title: 'Hindi and English Narration', to: '/narration', blurb: 'Listen to descriptions with play, pause, resume and live text highlighting.' },
  { n: 3, id: 'viewer', cat: 'immersive', icon: '🗿', title: 'Interactive 3D Viewer', to: '/viewer', blurb: 'Rotate, zoom and inspect the monument models in fullscreen.' },
  { n: 4, id: 'compare', cat: 'learn', icon: '🕰️', title: 'Before and After', to: '/compare', blurb: 'Compare how monuments looked then and now, with a restoration timeline.' },
  { n: 5, id: 'map', cat: 'travel', icon: '🗺️', title: 'Heritage Map with GPS', to: '/map', blurb: 'See every monument on a map and find the ones near you.' },
  { n: 6, id: 'hunt', cat: 'learn', icon: '🔍', title: 'QR Treasure Hunt', to: '/hunt', blurb: 'Follow clues, scan QR codes and earn points and badges.' },
  { n: 7, id: 'quiz', cat: 'learn', icon: '🏆', title: 'Quiz and Leaderboard', to: '/quiz', blurb: 'Test your knowledge, earn badges and join the leaderboard.' },
  { n: 8, id: 'admin', cat: 'admin', icon: '🛠️', title: 'Admin Dashboard', to: '/admin', blurb: 'Manage monuments, images, models and quiz questions securely.' },
  { n: 9, id: 'tours', cat: 'travel', icon: '🌐', title: '360° Virtual Tours', to: '/tours', blurb: 'Look around inside heritage locations with a panorama viewer.' },
  { n: 10, id: 'ar', cat: 'immersive', icon: '📱', title: 'AR Historical Reconstruction', to: '/ar', blurb: 'Place a monument in your room and read what it looked like.' },
  { n: 11, id: 'hotspots', cat: 'immersive', icon: '📍', title: 'AR Information Hotspots', to: '/hotspots', blurb: 'Tap points on the model to learn about its architecture.' },
  { n: 12, id: 'recognize', cat: 'ai', icon: '📷', title: 'AI Monument Recognition', to: '/recognize', blurb: 'Upload or capture a photo and identify the monument.' },
  { n: 13, id: 'passport', cat: 'learn', icon: '🛂', title: 'Digital Heritage Passport', to: '/passport', blurb: 'Collect stamps and badges and track your progress by country.' },
  { n: 14, id: 'timeline', cat: 'learn', icon: '⏳', title: 'Interactive Timeline', to: '/timeline', blurb: 'Travel through construction, rulers, transformations and restorations.' },
  { n: 15, id: 'personalities', cat: 'ai', icon: '👑', title: 'Talk to Historical Personalities', to: '/personalities', blurb: 'Clearly labelled AI simulations of figures linked to the monuments.' },
  { n: 16, id: 'trip', cat: 'travel', icon: '🧭', title: 'Smart Heritage Trip Planner', to: '/trip-planner', blurb: 'Pick monuments, get a suggested order and save your itinerary.' },
  { n: 17, id: 'preservation', cat: 'access', icon: '🛡️', title: 'Heritage Preservation Tracker', to: '/preservation', blurb: 'Learn about threats, restoration milestones and how to help.' },
  { n: 18, id: 'analytics', cat: 'admin', icon: '📊', title: 'Visitor Analytics', to: '/analytics', blurb: 'Real visit, quiz and AR event counts from the backend.' },
  { n: 19, id: 'accessibility', cat: 'access', icon: '♿', title: 'Accessibility Mode', to: '/accessibility', blurb: 'Larger text, high contrast, reduced motion and keyboard support.' },
  { n: 20, id: 'disassembly', cat: 'immersive', icon: '🧩', title: 'Monument Disassembly Mode', to: '/disassembly', blurb: 'Separate a monument into regions to see how it is put together.' },
]

// backend = result of GET /api/status (or null when the API cannot be reached).
export function featureStatus(id, backend) {
  const online = Boolean(backend)
  switch (id) {
    case 'guide': case 'personalities':
      return online && backend.ai ? 'available' : 'demo'
    case 'recognize':
      return online && backend.recognition ? 'available' : 'api'
    case 'admin': case 'analytics':
      if (!online) return 'offline'
      return backend.adminConfigured ? 'available' : 'api'
    case 'compare': case 'tours':
      return 'assets'
    case 'disassembly':
      return 'partial'
    default:
      return 'available'
  }
}

// Short honest notes shown on the feature cards.
export const FEATURE_NOTES = {
  guide: 'Live AI needs a key on the server. Without one, a clearly labelled demo answers from the built-in facts.',
  narration: 'Uses your browser’s voices. Hindi works only if your device has a Hindi voice installed.',
  compare: 'The slider needs verified historical images that are not bundled. Text comparison works now.',
  tours: 'Needs 360° images that are not bundled. The viewer shows what files to add.',
  hotspots: 'Configured for Taj Mahal, Qutub Minar, Colosseum and Pantheon.',
  disassembly: 'Works for Taj Mahal and Qutub Minar. Other models are single meshes and need prepared assets.',
  recognize: 'Needs an AI key on the server. Without one you get an upload demo only.',
  admin: 'Needs ADMIN_USERNAME, ADMIN_PASSWORD and JWT_SECRET on the server.',
  analytics: 'Shows real events recorded by the backend. Admin login required.',
  quiz: 'Scores are saved to the shared leaderboard only when the backend is connected.',
}
