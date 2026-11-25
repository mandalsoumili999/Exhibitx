# Changes (ExhibitX Professional Edition)

Modified and extended by **Aryan Jaiswal** (2026). Original work: ExhibitX AR museum project, Apache License 2.0 (see `NOTICE`).
This file lists the modifications, as required by section 4 of the licence.

## Kept from the original project (unchanged in behaviour)

* The cinematic intro and the India / Egypt / Rome gallery with all 12 monument screens, now in `my-react-app/src/legacy/` and reachable at `/intro` and `/gallery`.
* All GLB models and images (`public/models`, `src/assets`). Nothing was deleted or renamed.
* The AR launch screen, QR generation, QR scanning, digital passport and monument pages (rebuilt, see below).
* Vercel single-page-app rewrite (`vercel.json`).

## Original files that were replaced (functionality moved, not removed)

| Original file | Now |
|---|---|
| `src/places.js` | `src/data/places.js` (same exports, plus coordinates, categories, UNESCO year, Hindi text) |
| `src/PlacePage.jsx` (full-screen 3D at `/place/:slug`) | `src/pages/MonumentPage.jsx` + `src/components/ModelViewer.jsx` (the same route, now a full monument page) |
| `src/Scanner.jsx` | `src/features/treasure-hunt/ScannerPage.jsx` (adds permission handling, photo fallback, treasure-hunt counting) |
| `src/QrSheet.jsx` | `src/features/treasure-hunt/QrSheetPage.jsx` |
| `src/Passport.jsx` | `src/features/passport/PassportPage.jsx` |
| `src/extras.css` | `src/styles/theme.css` + `src/styles/features.css` |
| Manual state-based navigation in `App.jsx` | React Router (`src/App.jsx`) |

## Small edits inside the original gallery (`src/legacy`)

* Imports updated for the new folder layout.
* `ExploreAr.jsx`: the QR/AR link always used the Taj Mahal and a commented-out external GitHub Pages address; it now lets the visitor pick the monument and always uses the current website address. A footer line that sounded like an official archive ("Republic of India classical archive") was replaced with neutral ExhibitX text.
* `MuseumPage.jsx` / `Firstpage.jsx`: a Home link, the repository link now comes from `config.js`, credits show only Aryan Jaiswal.
* `Aframe.jsx`, `Tajmahalexplore.jsx` (unused GPS-AR screens): now load A-Frame and AR.js on demand from pinned versions.

## Phase 1: foundation and professional UI

* New dark charcoal / navy and antique-gold design system, responsive layouts, skip link, keyboard focus styles.
* Home, Dashboard, Explore (search and filters), Monument page (overview, 3D and AR, timeline, then and now, explore more, QR), Feature Hub with live status for all 20 features.
* `index.html` no longer loads A-Frame and AR.js (about 1.5 MB, one from a moving branch URL) on every page; they load only where needed.
* Code splitting: pages load on demand.

## Phase 2: 3D, AR and visitor experience

* One reusable 3D viewer: reset camera, auto-spin, fullscreen (with iOS fallback), loading bar, error fallback, AR launch with a clear fallback message.
* Hotspots measured from the real vertices of the Taj Mahal, Qutub Minar, Colosseum and Pantheon models.
* Narration with a real play / pause / resume / stop, voice and speed selection, English and Hindi, live caption highlighting, a clear message if no Hindi voice exists.
* QR treasure hunt (clues, points, bonus questions, badges, completion screen, practice mode), passport (stamps, badges, country progress, reset with confirmation, old stamps migrated).

## Phase 3: AI

* Express backend with secure AI proxy for Google Gemini or Anthropic Claude. Keys stay on the server.
* AI guide and six historical personalities (labelled as fictional simulations), Hindi and English, demo mode when no key exists (clearly labelled).
* Monument recognition endpoint (photo upload, content-type checked, not stored, no invented confidence number).

## Phase 4: learning and exploration

* Quiz (24 sample questions) with server-side scoring and a leaderboard.
* Timeline (per monument and global, with uncertain dates flagged), civilisation ribbons.
* Leaflet heritage map with GPS permission explanation, denied/unavailable handling, nearest monuments, directions links.
* Trip planner (nearest-neighbour order, straight-line distances, saved itineraries, Google Maps route link).
* Before / after panel (slider appears only when a real historical image exists).

## Phase 5: administration and advanced features

* Admin dashboard (JWT login, rate-limited, server-side authorisation): add / edit / hide / restore / delete monuments, image upload with content checks, 3D model references, quiz questions, visitor statistics.
* Analytics from real anonymous events recorded by the backend, date filter, SVG charts, labelled demo-data switch.
* 360° tours (Pannellum) with a clear placeholder until panoramas are added.
* Preservation tracker (educational, no live data), accessibility mode (text size, contrast, reduced motion, link underline, strong focus, captions), disassembly mode for Taj Mahal and Qutub Minar (region-based, labelled), honest "needs assets" for the other models.

## Quality

* 68 frontend tests (every route, behaviours, fallbacks) and 17 backend tests (auth, validation, scoring, uploads, CORS, AI paths with a fake provider).
* `three` is pinned to the range required by `@google/model-viewer` so a clean `npm install` works.

## Round 2: backend hardening (Aryan Jaiswal's master prompt)

* **JSON store**: file names are validated (no user-chosen paths), the last good copy is kept as `.bak`, a damaged file is moved aside and restored from the backup instead of silently resetting to empty (this was a real data-loss risk), and `check()` proves the disk is writable.
* **Admin**: scrypt password hashing (`ADMIN_PASSWORD_HASH`, `npm run hash-password`), activity log (`GET /api/admin/activity`, passwords never logged), backend health check (`GET /api/admin/health`).
* **AI**: new `POST /api/trip-plan` (only the monuments the visitor picked, no invented hours or prices); default model changed from `gemini-2.5-flash` to `gemini-3.8-flash` because Google limits 2.5 models to existing users; clear error when the model name is wrong; `npm run check-ai` tests your real key.
* **Render Free plan**: no persistent disk exists on Free, so `render.yaml` stays on the free plan, the admin health check reports whether data is permanent, the server warns at startup, and MongoDB Atlas (free) is the documented way to keep data. The Mongo store now has the same safety checks and is covered by tests with a fake collection (still not run against a live cluster).
* **Cold start**: the website now waits up to 60 s for a sleeping free Render service instead of showing "offline" after 8-20 s.
* Tests: backend 17 -> 27.

## Round 3: demo admin and full feature access

* **Demo admin** (optional, set in `.env`, never hardcoded): role `demo` with `DEMO_ADMIN_MODE=safe` (default; no delete, upload or feature switching) or `full`. The demo token stops working if the demo variables are removed.
* **All features tab** in the admin: all 20 features with real status, an Open link and an on/off switch. Switched-off features show a clear message to visitors; a signed-in admin can still open them. Stored on the server (`GET /api/features`, `PUT /api/admin/features/:id`).
* **System tab**: backend health, data permanence, a real "Test AI now" button (`POST /api/admin/ai-test`) and the admin activity log.
* Tests: backend 31, frontend 74.
