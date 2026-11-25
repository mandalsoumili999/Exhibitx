import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { Loading } from './components/Common'
import Home from './pages/Home'

// Pages are loaded on demand ("code splitting") so the first visit downloads as little as possible.
// The original gallery screens live in src/legacy and keep their own full-screen design (outside the new Layout).
const Intro = lazy(() => import('./legacy/Firstpage'))
const Gallery = lazy(() => import('./legacy/Maindashbord'))

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Explore = lazy(() => import('./pages/Explore'))
const MonumentPage = lazy(() => import('./pages/MonumentPage'))
const FeatureHub = lazy(() => import('./pages/FeatureHub'))
const GuidePage = lazy(() => import('./features/ai-guide/GuidePage'))
const PersonalitiesPage = lazy(() => import('./features/personalities/PersonalitiesPage'))
const RecognitionPage = lazy(() => import('./features/recognition/RecognitionPage'))
const MapPage = lazy(() => import('./features/map/MapPage'))
const TripPlannerPage = lazy(() => import('./features/trip-planner/TripPlannerPage'))
const TourPage = lazy(() => import('./features/virtual-tour/TourPage'))
const QuizPage = lazy(() => import('./features/quiz/QuizPage'))
const HuntPage = lazy(() => import('./features/treasure-hunt/HuntPage'))
const ScannerPage = lazy(() => import('./features/treasure-hunt/ScannerPage'))
const QrSheetPage = lazy(() => import('./features/treasure-hunt/QrSheetPage'))
const PassportPage = lazy(() => import('./features/passport/PassportPage'))
const TimelinePage = lazy(() => import('./features/timeline/TimelinePage'))
const PreservationPage = lazy(() => import('./features/preservation/PreservationPage'))
const DisassemblyPage = lazy(() => import('./features/disassembly/DisassemblyPage'))
const AdminPage = lazy(() => import('./features/admin/AdminPage'))
import FeatureGate from './components/FeatureGate'
const lazyNamed = (loader, name) => lazy(() => loader().then(m => ({ default: m[name] })))
const ViewerPage = lazyNamed(() => import('./features/viewer/ViewerPages'), 'ViewerPage')
const HotspotsPage = lazyNamed(() => import('./features/viewer/ViewerPages'), 'HotspotsPage')
const NarrationPage = lazyNamed(() => import('./features/viewer/ViewerPages'), 'NarrationPage')
const ComparePage = lazyNamed(() => import('./features/viewer/ViewerPages'), 'ComparePage')
const ARPage = lazyNamed(() => import('./features/viewer/ViewerPages'), 'ARPage')
const AnalyticsPage = lazyNamed(() => import('./pages/SimplePages'), 'AnalyticsPage')
const AccessibilityPage = lazyNamed(() => import('./pages/SimplePages'), 'AccessibilityPage')
const NotFound = lazyNamed(() => import('./pages/SimplePages'), 'NotFound')

export default function App() {
  return (
    <Suspense fallback={<Loading label="Loading ExhibitX…" />}>
      <Routes>
        {/* Original cinematic intro and gallery (kept from the first version of the project) */}
        <Route path="/intro" element={<Intro />} />
        <Route path="/gallery" element={<Gallery />} />

        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="explore" element={<Explore />} />
          <Route path="features" element={<FeatureHub />} />
          {/* QR codes point here: https://<your-domain>/place/<slug> */}
          <Route path="place/:slug" element={<MonumentPage />} />

          <Route path="guide" element={<FeatureGate id="guide"><GuidePage /></FeatureGate>} />
          <Route path="personalities/:id?" element={<FeatureGate id="personalities"><PersonalitiesPage /></FeatureGate>} />
          <Route path="recognize" element={<FeatureGate id="recognize"><RecognitionPage /></FeatureGate>} />
          <Route path="viewer/:slug?" element={<FeatureGate id="viewer"><ViewerPage /></FeatureGate>} />
          <Route path="hotspots/:slug?" element={<FeatureGate id="hotspots"><HotspotsPage /></FeatureGate>} />
          <Route path="ar/:slug?" element={<FeatureGate id="ar"><ARPage /></FeatureGate>} />
          <Route path="disassembly/:slug?" element={<FeatureGate id="disassembly"><DisassemblyPage /></FeatureGate>} />
          <Route path="narration/:slug?" element={<FeatureGate id="narration"><NarrationPage /></FeatureGate>} />
          <Route path="compare/:slug?" element={<FeatureGate id="compare"><ComparePage /></FeatureGate>} />
          <Route path="map" element={<FeatureGate id="map"><MapPage /></FeatureGate>} />
          <Route path="trip-planner" element={<FeatureGate id="trip"><TripPlannerPage /></FeatureGate>} />
          <Route path="tours/:slug?" element={<FeatureGate id="tours"><TourPage /></FeatureGate>} />
          <Route path="quiz" element={<FeatureGate id="quiz"><QuizPage /></FeatureGate>} />
          <Route path="hunt" element={<FeatureGate id="hunt"><HuntPage /></FeatureGate>} />
          <Route path="scan" element={<FeatureGate id="hunt"><ScannerPage /></FeatureGate>} />
          <Route path="qr" element={<FeatureGate id="hunt"><QrSheetPage /></FeatureGate>} />
          <Route path="passport" element={<FeatureGate id="passport"><PassportPage /></FeatureGate>} />
          <Route path="timeline" element={<FeatureGate id="timeline"><TimelinePage /></FeatureGate>} />
          <Route path="preservation/:slug?" element={<FeatureGate id="preservation"><PreservationPage /></FeatureGate>} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="analytics" element={<FeatureGate id="analytics"><AnalyticsPage /></FeatureGate>} />
          <Route path="accessibility" element={<AccessibilityPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
