# Deploying ExhibitX

Plan: **GitHub** (code) → **Render** (backend API) → **Vercel** (website). Data is kept as JSON files locally. On the **Render free plan** JSON files are temporary, so use the free **MongoDB Atlas** database (section 4) to keep data permanently. An **AI key** (Google Gemini) turns on live AI.

Deploy the backend first, because the website needs its address.

---

## 0. Check it runs on your computer

```powershell
cd C:\path\to\ExhibitX
npm run install:all
npm test            # 68 frontend + 17 backend tests
npm run build       # must finish without errors
npm run dev         # open http://localhost:5173
```

## 1. Put the code on GitHub

Create an empty repository on https://github.com/new (no README), then:

```powershell
cd C:\path\to\ExhibitX
git init
git add .
git status          # check: no .env file and no node_modules in the list
git commit -m "ExhibitX Professional Edition"
git branch -M main
git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, `dist`, `.env*` and server data. **Never commit `server\.env`.**

The 3D models are about 90 MB in total; each file is below GitHub's 100 MB limit.

## 2. Backend on Render

**Option A: Blueprint (fastest).** Render Dashboard → *New* → *Blueprint* → select your repo. Render reads `render.yaml` and asks for the secret values.

**Option B: manual.** *New* → *Web Service* → your repo, then:

| Field | Value |
|---|---|
| Root Directory | `server` |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |
| Instance type | Free |

**Environment variables** (Render → your service → *Environment*):

| Key | Value |
|---|---|
| `NODE_ENV` | `production` |
| `CLIENT_ORIGIN` | `https://YOUR-SITE.vercel.app` (you can add it after step 3; or use `*.vercel.app`) |
| `ADMIN_USERNAME` | a username you choose |
| `ADMIN_PASSWORD` | a long, unique password |
| `JWT_SECRET` | 40 random characters (generate below) |
| `GEMINI_API_KEY` | your key from https://aistudio.google.com/apikey (or use `ANTHROPIC_API_KEY`) |
| `MONGODB_URI` | Atlas connection string (section 4). Without it, data is lost on every restart |
| `ADMIN_PASSWORD_HASH` | made with `npm run hash-password -- "your-password"` inside `server` (use this instead of `ADMIN_PASSWORD`) |
| `GEMINI_MODEL` | `gemini-3.8-flash` |

Generate a secret in PowerShell:

```powershell
-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 40 | ForEach-Object {[char]$_})
```

When the deploy is "Live", test it (replace the address with yours):

```powershell
Invoke-RestMethod https://exhibitx-api.onrender.com/api/health
Invoke-RestMethod https://exhibitx-api.onrender.com/api/status
```

`status` should show `ai: True` if you added a key, and `adminConfigured: True`.

Free plan: the service sleeps after ~15 minutes idle and the first request then takes up to a minute (the website waits for it). Its disk is erased on every restart, so the leaderboard, analytics and admin changes need `MONGODB_URI` (section 4). Uploaded images are also erased: in the admin, paste an https image address (for example from Wikimedia Commons) instead of uploading. Check `GET /api/admin/health`: the `persistence` field says whether data is permanent.

## 3. Website on Vercel

1. https://vercel.com/new → import the same GitHub repo.
2. Settings on the import screen:

| Field | Value |
|---|---|
| Framework Preset | Vite |
| **Root Directory** | `my-react-app` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

3. **Environment Variables** → add `VITE_API_URL` = your Render address (for example `https://exhibitx-api.onrender.com`, no trailing slash).
4. Deploy. `vercel.json` already contains the single-page-app rewrite so links like `/place/taj-mahal` work when opened directly (this is what QR codes do).

Then go back to Render and set `CLIENT_ORIGIN` to your final Vercel address (for example `https://exhibitx.vercel.app`) and let it redeploy. If the browser shows a CORS error, this value is the reason.

> If Vercel complains that the upload is too large, host the `.glb` files elsewhere (a CDN or object storage) and change `model` in `src/data/places.js` to full `https://…` addresses. The viewer accepts both.

## 4. Keep data permanently for free: MongoDB Atlas (recommended on Render Free)

1. https://www.mongodb.com/cloud/atlas → create a free **M0** cluster.
2. *Database Access* → add a user with a password. *Network Access* → allow access from anywhere (`0.0.0.0/0`) because Render's addresses change.
3. *Connect* → *Drivers* → copy the connection string, replace `<password>`.
4. Put it in Render as `MONGODB_URI`. On start the server logs `storage : mongo`.

The MongoDB adapter follows the same interface as the file store but has not been tested against a live database by the author of this package, so check the leaderboard and admin after switching.

## 5. Tell the site its real address (QR codes, GPS)

* Open `https://YOUR-SITE.vercel.app/qr` and press *Print sheet*. The codes contain your real address automatically.
* GPS and the camera scanner require **HTTPS**. Vercel and Render give you HTTPS by default.
* Optional custom domain: Vercel → *Domains*. Update `CLIENT_ORIGIN` on Render, then print the QR codes again.

## 6. After deploying: checklist

```powershell
# API is up and keys are configured (no secrets are returned)
Invoke-RestMethod https://YOUR-API/api/status

# Admin routes must reject anonymous visitors (expect 401)
try { Invoke-RestMethod https://YOUR-API/api/admin/analytics } catch { $_.Exception.Response.StatusCode.value__ }
```

In the browser (preferably on a phone):

- [ ] Home, Explore and every monument open; a monument opened directly by URL does not 404
- [ ] `/features` shows **Backend connected** and the right statuses
- [ ] AI guide answers without the "Demo answer" label (if you added a key)
- [ ] 3D model loads; **View in AR** works on your phone
- [ ] `/scan` asks for camera permission; scanning a printed code opens the monument
- [ ] `/map` → *Find monuments near me* asks for location
- [ ] Quiz → submit score → it appears on the leaderboard
- [ ] `/admin` login works; adding a monument shows it on `/explore`
- [ ] `/analytics` shows your own visits

## 7. Updating later

```powershell
git add .
git commit -m "Describe your change"
git push
```

Vercel and Render redeploy automatically on every push.

## 8. Security reminders

* Never put API keys or `.env` in GitHub or in `VITE_` variables (anything starting with `VITE_` is public).
* Use a strong `ADMIN_PASSWORD` and rotate any key that was ever shared.
* The admin login is rate-limited and every admin request is checked on the server.
* Set a spending/usage limit on your AI provider account.
