// Login + everything that needs an administrator. Every /admin route is protected by requireAdmin (server-side).
import { Router } from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import { fileURLToPath } from 'node:url'
import { config } from '../config.js'
import { checkLogin, requireAdmin, signAdminToken } from '../middleware/auth.js'
import { aiConfigured, chat } from '../services/ai.js'
import { HttpError, bad, cleanStr, cleanText, isNum, isSlug } from '../middleware/validate.js'
import { emptyMonuments, loadQuiz } from './public.js'
import { ALWAYS_ON, FEATURE_IDS } from '../featureIds.js'

const BASE_SLUGS = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../data/seed/base-slugs.json', import.meta.url)), 'utf8'))
const IMAGE_RE = /^(\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp)|https:\/\/[^\s"'<>]{4,400})$/
const MODEL_RE = /^([\w .()-]{1,80}\.glb|https:\/\/[^\s"'<>]{4,400}\.glb(\?[^\s"'<>]*)?)$/i

// Turns the admin's form data into a safe monument object (only known fields, trimmed, length-limited).
function cleanMonument(b) {
  if (!b || typeof b !== 'object') throw bad('Send the monument as JSON.')
  const out = {
    name: cleanStr(b.name, 80), region: cleanStr(b.region, 30) || 'Other', country: cleanStr(b.country, 60), city: cleanStr(b.city, 60),
    location: cleanStr(b.location, 120), era: cleanStr(b.era, 60), category: cleanStr(b.category, 40),
    blurb: cleanText(b.blurb, 2000), blurbHi: cleanText(b.blurbHi, 2000),
  }
  if (!out.name) throw bad('Name is required.')
  if (out.blurb.length < 20) throw bad('The description must be at least 20 characters.')
  for (const k of ['lat', 'lng']) {
    if (b[k] === null || b[k] === undefined || b[k] === '') continue
    if (!isNum(b[k], k === 'lat' ? -90 : -180, k === 'lat' ? 90 : 180)) throw bad(`${k} is out of range.`)
    out[k] = b[k]
  }
  if (b.image) { if (typeof b.image !== 'string' || !IMAGE_RE.test(b.image)) throw bad('The image must be an uploaded file or an https:// address.'); out.image = b.image }
  if (b.model) { if (typeof b.model !== 'string' || !MODEL_RE.test(b.model)) throw bad('The model must be a .glb file name or an https:// address ending in .glb.'); out.model = b.model }
  if (b.facts !== undefined) {
    if (!Array.isArray(b.facts) || b.facts.length > 12) throw bad('Facts must be a list of up to 12 label/value pairs.')
    out.facts = b.facts.map(f => [cleanStr(f?.[0], 60), cleanStr(f?.[1], 160)]).filter(f => f[0] && f[1])
  }
  return out
}

function cleanQuestion(b) {
  const q = cleanStr(b?.q, 300)
  const options = Array.isArray(b?.options) ? b.options.map(o => cleanStr(o, 150)).filter(Boolean) : []
  if (q.length < 5) throw bad('Write the question (at least 5 characters).')
  if (options.length < 2 || options.length > 6) throw bad('Give between 2 and 6 answer options.')
  if (!Number.isInteger(b.answer) || b.answer < 0 || b.answer >= options.length) throw bad('The correct answer must be one of the options.')
  const slug = b.slug ? (isSlug(b.slug) ? b.slug : (() => { throw bad('Bad monument slug.') })()) : ''
  return { slug, region: cleanStr(b.region, 30), q, options, answer: b.answer, explain: cleanStr(b.explain, 400) }
}

function analytics(events, range) {
  const days = range === 'all' ? null : Number(range)
  const from = days ? Date.now() - days * 864e5 : 0
  const ev = events.filter(e => Date.parse(e.t) >= from)
  const count = t => ev.filter(e => e.type === t).length
  const tally = (list, key) => {
    const m = new Map()
    list.forEach(e => { const k = key(e); if (k) m.set(k, (m.get(k) || 0) + 1) })
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 8)
  }
  const mv = ev.filter(e => e.type === 'monument_view')
  const perDayMap = new Map()
  ev.filter(e => e.type === 'page_view').forEach(e => { const d = e.t.slice(0, 10); perDayMap.set(d, (perDayMap.get(d) || 0) + 1) })
  let perDay
  if (days) perDay = Array.from({ length: days }, (_, i) => { const d = new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10); return { date: d, views: perDayMap.get(d) || 0 } })
  else perDay = [...perDayMap].sort().map(([date, views]) => ({ date, views }))
  const quiz = ev.filter(e => e.type === 'quiz_complete' && typeof e.meta?.score === 'number' && e.meta?.total)
  return {
    range, totalEvents: ev.length, uniqueVisitors: new Set(ev.map(e => e.vid)).size,
    pageViews: count('page_view'), monumentViews: mv.length, quizCompletions: count('quiz_complete'),
    avgQuizPct: quiz.length ? Math.round(quiz.reduce((s, e) => s + (e.meta.score / e.meta.total) * 100, 0) / quiz.length) : null,
    arLaunches: count('ar_launch'), narrationPlays: count('narration_play'), huntFinds: count('hunt_found'), guideQuestions: count('guide_question'),
    perDay, topMonuments: tally(mv, e => e.slug).map(([slug, c]) => ({ slug, count: c })),
    countries: tally(mv, e => e.meta?.country).map(([name, c]) => ({ name, count: c })),
    categories: tally(mv, e => e.meta?.category).map(([name, c]) => ({ name, count: c })),
  }
}

export function adminRoutes({ store }) {
  const r = Router()
  // Admin activity log: what was done and when. Never stores passwords, tokens or request bodies. Keeps the latest 500 entries.
  const log = action => store.update('adminlog', [], list => { list.push({ t: new Date().toISOString(), action }); return list.slice(-500) }).catch(() => {})

  // ---- login (limited to 10 tries per 15 minutes per IP) ----
  r.post('/auth/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'RATE_LIMITED', message: 'Too many login attempts. Try again later.' } }), async (req, res) => {
    if (!config.adminConfigured) throw new HttpError(503, 'ADMIN_NOT_CONFIGURED', 'Admin is not configured on the server.')
    const { username, password } = req.body || {}
    const role = checkLogin(username, password)
    await log('login ' + (role ? 'ok' + (role === 'demo' ? ' (demo)' : '') : 'failed'))
    if (!role) throw new HttpError(401, 'BAD_LOGIN', 'Wrong username or password.')
    res.json({ role, token: signAdminToken(role), expiresIn: 7200 })
  })

  const admin = Router()
  admin.use(requireAdmin)
  // Record every successful change (POST/PUT/DELETE) in the activity log.
  admin.use((req, res, next) => {
    if (req.method !== 'GET') res.on('finish', () => { if (res.statusCode < 400) log(`${req.method} ${req.path}`) })
    next()
  })
  // The demo account (safe mode) can look at and use every screen, but cannot delete, upload or switch features on or off.
  admin.use((req, res, next) => {
    const restricted = req.method === 'DELETE' || req.path === '/upload' || (req.method === 'PUT' && req.path.startsWith('/features'))
    if (req.role === 'demo' && config.demoMode === 'safe' && restricted) {
      return res.status(403).json({ error: 'DEMO_RESTRICTED', message: 'The demo admin cannot delete, upload or switch features off. Sign in as the real admin to do this.' })
    }
    next()
  })
  admin.get('/me', (req, res) => res.json({ ok: true, role: req.role, demoMode: req.role === 'demo' ? config.demoMode : null }))

  // Switch features on or off for visitors. Stored as a list of switched-off ids.
  admin.get('/features', async (req, res) => res.json({ ids: FEATURE_IDS, alwaysOn: ALWAYS_ON, disabled: (await store.get('features', { disabled: [] })).disabled }))
  admin.put('/features/:id', async (req, res) => {
    const { id } = req.params
    if (!FEATURE_IDS.includes(id)) throw bad('Unknown feature.')
    if (ALWAYS_ON.includes(id)) throw bad('This feature cannot be switched off.')
    if (typeof req.body?.enabled !== 'boolean') throw bad('"enabled" must be true or false.')
    const next = await store.update('features', { disabled: [] }, f => {
      const set = new Set(f.disabled); req.body.enabled ? set.delete(id) : set.add(id); f.disabled = [...set]
    })
    res.json({ disabled: next.disabled })
  })
  admin.get('/activity', async (req, res) => res.json({ entries: (await store.get('adminlog', [])).slice(-100).reverse() }))

  // "Test AI now": one tiny real request, so the admin sees whether the key and model work. Costs a fraction of a cent.
  admin.post('/ai-test', async (req, res) => {
    if (!aiConfigured()) throw new HttpError(503, 'AI_NOT_CONFIGURED', 'No AI key is set on the server.')
    const started = Date.now()
    const reply = await chat({ system: 'Answer in one short sentence.', messages: [{ role: 'user', content: 'Who built the Taj Mahal?' }], maxTokens: 60 })
    res.json({ ok: true, provider: config.ai.provider, model: config.ai.provider === 'gemini' ? config.ai.geminiModel : config.ai.anthropicModel, ms: Date.now() - started, sample: reply.slice(0, 160) })
  })

  // Backend health for the dashboard: storage really written and read back, upload folder writable, AI configured.
  admin.get('/health', async (req, res) => {
    let storage = { kind: store.kind, ok: false }
    try { storage = { kind: store.kind, ok: true, ...(store.check ? await store.check() : {}) } } catch { /* ok stays false */ }
    let uploads = false
    try { await fs.promises.access(config.uploadDir, fs.constants.W_OK); uploads = true } catch { /* not writable */ }
    const persistence = store.kind === 'mongo' ? 'permanent (database)' : process.env.DATA_DIR ? 'permanent only if DATA_DIR is on a persistent disk' : 'temporary (erased on restart on free hosting)'
    res.json({ ok: storage.ok && uploads, persistence, storage, uploadsWritable: uploads, ai: { configured: aiConfigured(), provider: config.ai.provider }, uptimeSeconds: Math.round(process.uptime()) })
  })

  // ---- monuments ----
  admin.post('/monuments', async (req, res) => {
    const slug = req.body?.slug
    if (!isSlug(slug)) throw bad('The address name (slug) may contain only lowercase letters, numbers and hyphens.')
    if (BASE_SLUGS.includes(slug)) throw bad('That slug belongs to a built-in monument.')
    const m = { ...cleanMonument(req.body), slug }
    await store.update('monuments', emptyMonuments(), db => {
      if (db.custom.some(c => c.slug === slug)) throw new HttpError(409, 'EXISTS', 'A monument with that slug already exists.')
      db.custom.push(m)
    })
    res.status(201).json(m)
  })

  admin.put('/monuments/:slug', async (req, res) => {
    const { slug } = req.params
    const m = cleanMonument(req.body)
    await store.update('monuments', emptyMonuments(), db => {
      const i = db.custom.findIndex(c => c.slug === slug)
      if (i >= 0) { db.custom[i] = { ...m, slug }; return }
      if (!BASE_SLUGS.includes(slug)) throw new HttpError(404, 'NOT_FOUND', 'No such monument.')
      db.overrides[slug] = m
    })
    res.json({ ok: true })
  })

  admin.delete('/monuments/:slug', async (req, res) => {
    const { slug } = req.params
    await store.update('monuments', emptyMonuments(), db => {
      const i = db.custom.findIndex(c => c.slug === slug)
      if (i >= 0) { db.custom.splice(i, 1); return } // added monuments are deleted for real
      if (!BASE_SLUGS.includes(slug)) throw new HttpError(404, 'NOT_FOUND', 'No such monument.')
      if (!db.hidden.includes(slug)) db.hidden.push(slug) // built-in monuments are only hidden (and can be restored)
    })
    res.status(204).end()
  })

  admin.post('/monuments/:slug/restore', async (req, res) => {
    await store.update('monuments', emptyMonuments(), db => { db.hidden = db.hidden.filter(s => s !== req.params.slug) })
    res.status(204).end()
  })
  admin.delete('/monuments/:slug/override', async (req, res) => {
    await store.update('monuments', emptyMonuments(), db => { delete db.overrides[req.params.slug] })
    res.status(204).end()
  })

  // ---- image upload ----
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } })
  admin.post('/upload', upload.single('image'), async (req, res) => {
    const f = req.file
    if (!f) throw bad('Choose an image to upload.')
    const b = f.buffer
    const ext = b[0] === 0xff && b[1] === 0xd8 ? 'jpg' : b.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null
    if (!ext) throw bad('Only JPEG, PNG or WebP images are accepted.') // checks the real file contents, not just the file name
    await fs.promises.mkdir(config.uploadDir, { recursive: true })
    const name = crypto.randomUUID() + '.' + ext // random name: the visitor-supplied name is never used
    await fs.promises.writeFile(path.join(config.uploadDir, name), b)
    res.status(201).json({ url: '/uploads/' + name })
  })

  // ---- quiz questions ----
  admin.get('/quiz', async (req, res) => res.json({ questions: await loadQuiz(store) }))
  admin.post('/quiz', async (req, res) => {
    const q = { id: 'q-' + crypto.randomBytes(4).toString('hex'), ...cleanQuestion(req.body) }
    await loadQuiz(store)
    await store.update('quiz', [], list => { list.push(q) })
    res.status(201).json(q)
  })
  admin.put('/quiz/:id', async (req, res) => {
    const q = cleanQuestion(req.body)
    await loadQuiz(store)
    await store.update('quiz', [], list => {
      const i = list.findIndex(x => x.id === req.params.id)
      if (i < 0) throw new HttpError(404, 'NOT_FOUND', 'No such question.')
      list[i] = { id: req.params.id, ...q }
    })
    res.json({ ok: true })
  })
  admin.delete('/quiz/:id', async (req, res) => {
    await loadQuiz(store)
    await store.update('quiz', [], list => {
      const i = list.findIndex(x => x.id === req.params.id)
      if (i < 0) throw new HttpError(404, 'NOT_FOUND', 'No such question.')
      list.splice(i, 1)
    })
    res.status(204).end()
  })

  // ---- analytics ----
  admin.get('/analytics', async (req, res) => {
    const range = ['7', '30', '90', 'all'].includes(req.query.range) ? req.query.range : '30'
    res.json(analytics(await store.get('events', []), range))
  })

  r.use('/admin', admin)
  return r
}
