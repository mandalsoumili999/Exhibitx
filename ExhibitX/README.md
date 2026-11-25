# ExhibitX: The Next Generation AI-Powered Heritage Museum

**ExhibitX Professional Edition** is an interactive digital museum. Visitors explore monuments from India, Egypt and Rome in 3D and augmented reality, ask an AI guide, listen to narration in English and Hindi, follow a QR treasure hunt, take quizzes and collect stamps in a heritage passport.

Developed by **Aryan Jaiswal**. Built on the open-source ExhibitX AR museum project (Apache License 2.0, see `NOTICE` and `CHANGES.md`).

```
Frontend  React 19 + Vite + React Router        -> deploy on Vercel
Backend   Node.js + Express (AI, admin, quiz)   -> deploy on Render
Storage   JSON files locally; on Render Free use MongoDB Atlas (MONGODB_URI) to keep data
3D / AR   <model-viewer> (3D + AR), three.js (exploded view), A-Frame (immersive scene), Pannellum (360°), Leaflet (maps)
```

---

## 1. Quick start (Windows PowerShell)

You need **Node.js 20 or newer** (22 recommended): https://nodejs.org

```powershell
# 1. Open PowerShell in the folder you extracted (the one that contains README.md)
cd C:\path\to\ExhibitX

# 2. Install everything (root + frontend + backend). Takes a few minutes the first time.
npm run install:all

# 3. (Optional) create the backend settings file. The site works without it.
Copy-Item server\.env.example server\.env

# 4. Start frontend and backend together
npm run dev
```

Open **http://localhost:5173**. The backend runs on http://localhost:5000 and the website forwards `/api` to it automatically.

Without any settings the site still works: the AI guide runs in clearly labelled **demo mode**, and the admin, analytics and shared leaderboard stay switched off until you configure the server (section 3).

Other commands:

| Command | What it does |
|---|---|
| `npm run dev` | frontend + backend together (development) |
| `npm run dev:client` / `npm run dev:server` | only one of them |
| `npm run build` | production build of the frontend into `my-react-app\dist` |
| `npm run preview` | serve that production build locally |
| `npm start` | start the backend only (what Render runs) |
| `npm test` | all automated tests (68 frontend + 17 backend) |
| `npm run lint` | ESLint on the frontend |
| `npm run knowledge` | regenerate the backend's AI facts and quiz copy from the frontend data (run after you edit `src\data\*.js`) |

---

## 2. Project structure

```
ExhibitX/
├─ my-react-app/                 FRONTEND (React + Vite)
│  ├─ public/
│  │  ├─ models/                 your 3D monument .glb files (unchanged)
│  │  ├─ panoramas/              put 360° images here (see section 6)
│  │  └─ historical/             put verified historical photos here
│  └─ src/
│     ├─ components/             Layout, Navbar, Footer, ModelViewer, shared UI
│     ├─ pages/                  Home, Dashboard, Explore, MonumentPage, FeatureHub
│     ├─ features/               one folder per feature (ai-guide, quiz, map, admin, ...)
│     ├─ data/                   places, timeline, hotspots, quiz bank, personalities, ...
│     ├─ services/               api client, progress store, analytics, map helpers
│     ├─ hooks/  styles/  test/
│     └─ legacy/                 the ORIGINAL cinematic intro + India/Egypt/Rome gallery (kept)
├─ server/                       BACKEND (Express)
│  ├─ src/                       routes, middleware, services, store adapters
│  ├─ data/seed/                 generated facts + quiz copy (committed)
│  └─ test/                      API tests
├─ render.yaml                   Render blueprint
├─ NOTICE  LICENSE  CHANGES.md   attribution, licence, list of changes
└─ DEPLOYMENT.md                 step-by-step Vercel + Render guide
```

Routes: `/` home · `/explore` · `/place/:slug` (the QR target) · `/features` · `/guide` · `/personalities` · `/recognize` · `/viewer` · `/hotspots` · `/ar` · `/disassembly` · `/narration` · `/compare` · `/map` · `/trip-planner` · `/tours` · `/quiz` · `/hunt` · `/scan` · `/qr` · `/passport` · `/timeline` · `/preservation` · `/admin` · `/analytics` · `/accessibility` · `/intro` and `/gallery` (the original experience).

---

## 3. Settings (environment variables)

Backend: `server\.env` (copy from `server\.env.example`). On Render you type them into the dashboard.

| Variable | Needed for | Notes |
|---|---|---|
| `CLIENT_ORIGIN` | CORS | Your website address(es), comma separated. Supports `*.vercel.app`. |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `JWT_SECRET` | Admin dashboard + analytics | JWT_SECRET must be 16+ random characters. Without all three the admin is off. |
| `GEMINI_API_KEY` **or** `ANTHROPIC_API_KEY` | Live AI guide, personalities, monument recognition | Without a key the site uses demo mode. `GEMINI_MODEL` / `ANTHROPIC_MODEL` override the model names. |
| `DATA_DIR`, `UPLOAD_DIR` | Where JSON data and uploads are saved | Locally the defaults are fine. Only change them if you have a paid Render disk. |
| `ADMIN_PASSWORD_HASH` | Hashed admin password (recommended) | Make it with `npm run hash-password -- "password"` in `server`. |
| `MONGODB_URI` | Free permanent storage (MongoDB Atlas) | Recommended on Render Free. Not used unless set. |

Frontend: `my-react-app\.env.local` (local) or Vercel settings.

| Variable | Notes |
|---|---|
| `VITE_API_URL` | Your Render URL. **Leave empty locally.** |
| `VITE_REPO_URL` | Optional repository link for the footer. |

**AI setup, fastest route:** open https://aistudio.google.com/apikey, create a key, put it in `server\.env` as `GEMINI_API_KEY=...`, restart `npm run dev`. The Feature Hub then shows the AI guide as **Available**. Model names change over time: if a model is retired, set `GEMINI_MODEL` to a current one.

API keys are only ever read by the server. They are never placed in browser code, and `/api/status` only reports *whether* a key exists.

---

## 4. The 20 features and their honest status

| # | Feature | Status out of the box | What it needs |
|---|---|---|---|
| 1 | AI Museum Guide | **Demo Mode** → Available with a key | AI key on the server |
| 2 | Hindi/English narration | **Available** | A Hindi voice installed on the device for Hindi audio |
| 3 | Interactive 3D viewer | **Available** | – |
| 4 | Before and after | Text comparison available; image slider **needs assets** | Verified historical images (`public/historical`) |
| 5 | Heritage map + GPS | **Available** | Internet for map tiles; GPS needs HTTPS or localhost |
| 6 | QR treasure hunt | **Available** | Print QR codes at `/qr` (or use practice mode) |
| 7 | Quiz + leaderboard | Quiz available; shared leaderboard needs the backend | Backend |
| 8 | Admin dashboard | **Requires API configuration** | `ADMIN_*` + `JWT_SECRET` |
| 9 | 360° tours | Viewer ready; **needs assets** | Panorama images |
| 10 | AR reconstruction | **Available** on AR-capable phones (fallback elsewhere) | Android Chrome (ARCore) or iPhone Safari |
| 11 | AR info hotspots | **Available** for Taj Mahal, Qutub Minar, Colosseum, Pantheon | Measure more per model (section 6) |
| 12 | AI monument recognition | **Requires API configuration** | AI key on the server |
| 13 | Heritage passport | **Available** | – |
| 14 | Interactive timeline | **Available** | – |
| 15 | Historical personalities | **Demo Mode** → Available with a key | AI key |
| 16 | Trip planner | **Available** | Straight-line distances only |
| 17 | Preservation tracker | **Available** | Educational text, no live data |
| 18 | Visitor analytics | **Requires API configuration** | Backend + admin login; shows real events only |
| 19 | Accessibility mode | **Available** | – |
| 20 | Monument disassembly | **Partial**: Taj Mahal and Qutub Minar only | Prepared 3D assets for the other models |

The Feature Hub page (`/features`) shows these statuses live, based on what the backend actually reports.

### Important honesty notes

* **Disassembly:** every monument `.glb` in this project is a *single scanned mesh*. None has separate architectural parts. The Taj Mahal and Qutub Minar modes cut the mesh into regions by position (minarets, chhatris, dome, platform, body; five storeys + Iron Pillar). The page says so. Other models show "Requires additional 3D assets" and exactly what is needed.
* **Hotspots** were placed by measuring the real vertices of each GLB file, not by guessing. If you replace a model file, re-measure them.
* **Recognition** does not return a "confidence score": the AI gives no calibrated number and none is invented.
* **Leaderboard:** quiz scores are re-calculated on the server from the submitted answers. Names are not verified accounts (no visitor login exists), so the board is for fun, not for prizes.
* **Analytics:** only events recorded by *your* backend are shown. "Demo data" is a labelled switch for presentations.
* **Dates and facts** (`src/data/timeline.js` etc.) were compiled from well-known references and uncertain dates are flagged. **Please verify them against a source you can cite** before submitting this as academic work. Hindi text should be proof-read by a Hindi speaker.
* **Historical personalities** are labelled on every screen as fictional AI simulations.

---

## 5. How QR codes work

Every monument opens at `https://YOUR-DOMAIN/place/<slug>`. The QR codes are generated from **the address of the page you are on**, so after deployment they automatically use your real domain: no personal GitHub Pages link is hard-coded anywhere.

* Print codes: open `/qr` **on your deployed https site** (not localhost), check the address in the box, and press *Print sheet*.
* Scanning with the in-app scanner (`/scan`) or a phone camera opens the monument; the in-app scanner adds `?qr=1`, which counts the find for the treasure hunt.
* Old printed codes (`/place/<slug>` without `?qr=1`) still work and open the monument.

---

## 6. Adding content

**New monument (no code):** `/admin` → Monuments → *Add monument*. For a 3D model, copy the `.glb` into `my-react-app\public\models` and type its file name, or paste an `https://…glb` address. Built-in monuments can be edited or hidden (never erased) and restored.

**Permanent monument (code):** add an object to `PLACES` in `my-react-app\src\data\places.js`, plus entries in `hindi.js`, `timeline.js`, `quizBank.js` (`HUNT`), then run `npm run knowledge`.

**Hotspots for another model:** open the model in https://modelviewer.dev/editor/, click the feature to read its `data-position` and `data-normal`, and add it to `src\data\hotspots.js`.

**360° tours:** put equirectangular JPGs (2:1, ≥ 4096×2048) at `my-react-app\public\panoramas\<slug>\<scene-id>.jpg` and list the scenes in `src\data\assets.js`. Until then the tour page shows a clear placeholder naming the exact files. Marker angles (`pitch`/`yaw`) depend on your image.

**Historical images:** put a verified, licensed image at `my-react-app\public\historical\<slug>.jpg` and add its caption, credit and licence in `src\data\assets.js`.

**Quiz questions:** edit in the Admin dashboard (stored on the server), or edit `src\data\quizBank.js` and run `npm run knowledge`.

---

## 7. What was verified, and what was not

Verified in the build environment:

* `npm run build` succeeds; `npm run lint` has no errors.
* **68 frontend tests** pass: every route renders with the backend offline; passport, badges and reset-with-confirmation; QR hunt flow (`?qr=1`); quiz flow; narration controls (play/pause/resume/stop, Hindi-without-voice message); accessibility settings persistence; trip-planner ordering; honest fallbacks (tours, comparison, disassembly, recognition, admin).
* **17 backend tests** pass: unauthorised admin requests are rejected (401), login, input validation, server-side quiz scoring, upload content checks, CORS, error handling, and the AI code paths against a **fake** AI provider (correct prompts, key header, error mapping, no key leaked in `/api/status`).
* Hotspot positions and disassembly regions were checked numerically against the real vertex data of the four models.

**Not** verified here (no real device, GPU or accounts available). Please test these yourself:

* Real calls to Gemini/Anthropic with your key (the code is tested only against a fake provider).
* MongoDB storage (`MONGODB_URI`): the adapter has the same interface as the file store but was not run against a live database.
* AR launch on a real Android/iPhone, camera QR scanning, GPS on a real device.
* 3D rendering, the exploded view and the Pannellum viewer in a real browser (jsdom has no WebGL). Test the exploded view on `/disassembly/taj-mahal`.
* Text-to-speech voices (depend on the device), and layout on real phones/tablets (CSS is responsive but not device-tested).

Responsive checklist to run in the browser (DevTools → device toolbar): iPhone SE (375 px), iPad (768 px), laptop (1366 px), desktop (1920 px) on Home, a monument page, Map, Quiz and Admin.

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` fails with ERESOLVE | Use Node 20+; run `npm run install:all` from the root. three.js is pinned to the version `model-viewer` requires. |
| Feature Hub says "Backend not connected" | Start it with `npm run dev`, check `http://localhost:5000/api/status`, and keep `VITE_API_URL` empty locally. |
| Browser blocks the API on Vercel (CORS error) | Put your Vercel address in `CLIENT_ORIGIN` on Render and redeploy. |
| AI says "AI key rejected" | Check the key and model name in the server settings. |
| Map location does nothing | Needs HTTPS or localhost; check the browser's site permission. |
| Camera scanner is blank | Needs HTTPS (or localhost) and camera permission. Use *scan from a photo* as a fallback. |
| AR button says AR is unavailable | Use Android Chrome (ARCore) or iPhone Safari. The 3D viewer still works. |
| Admin uploads vanish on Render | Free Render has no persistent disk. Paste an https image address in admin, or see DEPLOYMENT.md. |
| First request to Render is slow | Free services sleep after inactivity; the first call can take about a minute. |

---

## 9. Credits and licence

Developed by **Aryan Jaiswal**.

Licensed under the **Apache License 2.0** (see `LICENSE`). This work is a derivative of the open-source ExhibitX AR museum project; its attribution notice is kept in `NOTICE`, as the licence requires. `CHANGES.md` lists what was modified. Map data © OpenStreetMap contributors. Fonts from Google Fonts. ExhibitX is not affiliated with UNESCO or any heritage authority.

## Demo admin

Add these two lines to `server/.env` (choose your own password) and restart:

    DEMO_ADMIN_USERNAME=demo
    DEMO_ADMIN_PASSWORD=your-own-demo-password
    DEMO_ADMIN_MODE=full

Sign in at `/admin` with them. `full` is for your own computer. On a public website use `safe` (or leave the demo out), because anyone who knows the demo password can use it.
