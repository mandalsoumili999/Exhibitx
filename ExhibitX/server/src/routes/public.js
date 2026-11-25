// Public (no login) endpoints: status, AI chat, recognition, monuments, quiz, leaderboard, events.
import { Router } from 'express'
import crypto from 'node:crypto'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { config } from '../config.js'
import { aiConfigured, chat, vision } from '../services/ai.js'
import { guidePrompt, knownPersonas, knownSlugs, personaPrompt, recognitionPrompt, tripPrompt } from '../services/prompts.js'
import { HttpError, bad, cleanStr, cleanText, isSlug } from '../middleware/validate.js'

const limiter = (windowMin, max, message) => rateLimit({ windowMs: windowMin * 60 * 1000, limit: max, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'RATE_LIMITED', message } })
const SEED_QUIZ = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../data/seed/quiz.json', import.meta.url)), 'utf8'))

export const EVENT_TYPES = ['page_view', 'monument_view', 'model_view', 'ar_launch', 'quiz_complete', 'hunt_found', 'hunt_challenge', 'guide_question', 'personality_chat', 'narration_play', 'map_open', 'tour_open', 'recognize_use']

export async function loadQuiz(store) {
  const q = await store.get('quiz', null)
  if (q) return q
  return store.set('quiz', SEED_QUIZ)
}
export const emptyMonuments = () => ({ overrides: {}, hidden: [], custom: [] })

export function publicRoutes({ store }) {
  const r = Router()

  r.get('/health', (req, res) => res.json({ ok: true }))

  r.get('/status', (req, res) => res.json({
    ok: true,
    ai: aiConfigured(),
    aiProvider: config.ai.provider,
    recognition: aiConfigured(),
    adminConfigured: config.adminConfigured,
    storage: store.kind,
  }))

  // Which features the admin has switched off (the website hides or blocks them).
  r.get('/features', async (req, res) => res.json({ disabled: (await store.get('features', { disabled: [] })).disabled }))

  // ---------- AI chat: museum guide and historical personalities ----------
  r.post('/chat', limiter(10, 25, 'You are asking too fast. Please wait a few minutes.'), async (req, res) => {
    if (!aiConfigured()) throw new HttpError(503, 'AI_NOT_CONFIGURED', 'AI is not configured on the server.')
    const { messages, slug, persona, lang } = req.body || {}
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 12) throw bad('Send between 1 and 12 messages.')
    const clean = messages.map(m => ({ role: m?.role === 'assistant' ? 'assistant' : m?.role === 'user' ? 'user' : null, content: cleanText(m?.content, 600) }))
    if (clean.some(m => !m.role || !m.content)) throw bad('Each message needs a role (user or assistant) and some text.')
    if (clean[clean.length - 1].role !== 'user') throw bad('The last message must be from the user.')
    if (slug !== undefined && (!isSlug(slug) || !knownSlugs.includes(slug))) throw bad('Unknown monument.')
    if (persona !== undefined && !knownPersonas.includes(persona)) throw bad('Unknown personality.')
    const language = lang === 'hi' ? 'hi' : 'en'
    // Gemini wants the first message to be from the user, so drop any leading assistant messages.
    while (clean[0].role === 'assistant') clean.shift()
    const system = persona ? personaPrompt({ id: persona, lang: language }) : guidePrompt({ slug, lang: language })
    const reply = await chat({ system, messages: clean })
    res.json({ reply, mode: 'live' })
  })

  // ---------- AI trip planner: written itinerary for monuments the visitor already picked ----------
  r.post('/trip-plan', limiter(10, 10, 'Too many trip plans requested. Please wait a few minutes.'), async (req, res) => {
    if (!aiConfigured()) throw new HttpError(503, 'AI_NOT_CONFIGURED', 'AI is not configured on the server.')
    const { slugs, days, interests, lang } = req.body || {}
    if (!Array.isArray(slugs) || slugs.length < 1 || slugs.length > 12) throw bad('Pick between 1 and 12 monuments.')
    if (slugs.some(s => !isSlug(s) || !knownSlugs.includes(s)) || new Set(slugs).size !== slugs.length) throw bad('The monument list contains an unknown or repeated monument.')
    const nDays = Number(days)
    if (!Number.isInteger(nDays) || nDays < 1 || nDays > 14) throw bad('Days must be a whole number from 1 to 14.')
    const plan = await chat({ system: tripPrompt({ slugs, days: nDays, interests: cleanStr(interests, 200), lang: lang === 'hi' ? 'hi' : 'en' }), messages: [{ role: 'user', content: 'Please write my visiting plan.' }], maxTokens: 1200 })
    res.json({ plan, mode: 'live' })
  })

  // ---------- Monument recognition (photo upload) ----------
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024, files: 1 } })
  r.post('/recognize', limiter(10, 10, 'Too many recognition requests. Please wait a few minutes.'), upload.single('image'), async (req, res) => {
    if (!aiConfigured()) throw new HttpError(503, 'AI_NOT_CONFIGURED', 'Recognition is not configured on the server.')
    const f = req.file
    if (!f) throw bad('Please upload an image in the "image" field.')
    const sig = f.buffer.subarray(0, 12)
    const mime = sig[0] === 0xff && sig[1] === 0xd8 ? 'image/jpeg' : sig.subarray(0, 4).toString('hex') === '89504e47' ? 'image/png' : sig.subarray(0, 4).toString() === 'RIFF' && sig.subarray(8, 12).toString() === 'WEBP' ? 'image/webp' : null
    if (!mime) throw bad('Only JPEG, PNG or WebP images are accepted.')
    const text = await vision({ system: recognitionPrompt(), prompt: 'Which monument does this photo show?', image: { mime, base64: f.buffer.toString('base64') } })
    let parsed = {}
    try { parsed = JSON.parse(text.replace(/^```json|```$/g, '').trim()) } catch { /* the model did not return JSON */ }
    const slugOut = knownSlugs.includes(parsed.slug) ? parsed.slug : null
    // We do NOT return a confidence number: the AI does not give a calibrated one, and we will not invent it.
    res.json({ match: { slug: slugOut, reason: cleanStr(parsed.reason, 400) || (slugOut ? '' : 'No matching monument was identified.') }, mode: 'live' })
  })

  // ---------- Monument edits made in the admin dashboard ----------
  r.get('/monuments', async (req, res) => res.json(await store.get('monuments', emptyMonuments())))

  // ---------- Quiz ----------
  r.get('/quiz', async (req, res) => res.json({ questions: await loadQuiz(store) }))

  r.post('/scores', limiter(10, 10, 'Too many score submissions. Please wait a few minutes.'), async (req, res) => {
    const name = cleanStr(req.body?.name, 24)
    if (name.length < 2) throw bad('Please enter a name with at least 2 characters.')
    const answers = req.body?.answers
    if (!Array.isArray(answers) || answers.length < 1 || answers.length > 30) throw bad('Send between 1 and 30 answers.')
    const bank = await loadQuiz(store)
    const seen = new Set()
    let score = 0
    for (const a of answers) {
      const q = bank.find(x => x.id === a?.id)
      if (!q || seen.has(q.id) || !Number.isInteger(a.choice)) throw bad('Your answers contain an unknown or repeated question.')
      seen.add(q.id)
      if (a.choice === q.answer) score++
    }
    // The score is calculated HERE from the stored answers, so a visitor cannot just post a fake score.
    const total = answers.length
    const entry = { id: crypto.randomUUID(), name, score, total, pct: Math.round((score / total) * 100), at: new Date().toISOString() }
    const all = await store.update('scores', [], list => { list.push(entry); return list.slice(-2000) })
    const sorted = rank(all)
    res.status(201).json({ ...entry, rank: sorted.findIndex(e => e.id === entry.id) + 1 })
  })

  r.get('/leaderboard', async (req, res) => {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50)
    res.json({ entries: rank(await store.get('scores', [])).slice(0, limit) })
  })

  // ---------- Anonymous analytics events ----------
  r.post('/events', limiter(1, 120, 'Too many events.'), async (req, res) => {
    const { type, slug, visitorId, meta } = req.body || {}
    if (!EVENT_TYPES.includes(type)) throw bad('Unknown event type.')
    if (slug !== undefined && slug !== null && !isSlug(slug)) throw bad('Bad slug.')
    const cleanMeta = {}
    if (meta && typeof meta === 'object' && !Array.isArray(meta)) {
      for (const [k, v] of Object.entries(meta).slice(0, 8)) {
        if (/^[a-zA-Z_]{1,20}$/.test(k) && ['string', 'number', 'boolean'].includes(typeof v)) cleanMeta[k] = typeof v === 'string' ? cleanStr(v, 60) : v
      }
    }
    // The visitor id is hashed with a secret, so stored events cannot be tied back to a browser id. No IP address is stored.
    const vid = crypto.createHash('sha256').update(String(visitorId || 'anonymous').slice(0, 80) + (config.jwtSecret || 'exhibitx')).digest('hex').slice(0, 16)
    const ev = { t: new Date().toISOString(), type, slug: slug || undefined, vid, meta: Object.keys(cleanMeta).length ? cleanMeta : undefined }
    await store.update('events', [], list => { list.push(ev); return list.length > 50000 ? list.slice(-50000) : list })
    res.status(204).end()
  })

  return r
}

// Best first: highest percentage, then more questions answered, then earliest.
function rank(list) {
  return [...list].sort((a, b) => b.pct - a.pct || b.total - a.total || a.at.localeCompare(b.at))
}
