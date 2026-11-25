// Backend tests: run with `npm test` inside the server folder. They start the API on a random port with a temporary
// data folder and check validation, admin protection, server-side quiz scoring and uploads.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'exhibitx-test-'))
process.env.ADMIN_USERNAME = 'tester'
process.env.ADMIN_PASSWORD = 'correct-horse-battery'
process.env.JWT_SECRET = 'a-long-random-test-secret-value'
process.env.DEMO_ADMIN_USERNAME = 'demo'
process.env.DEMO_ADMIN_PASSWORD = 'demo-pass-for-tests'
delete process.env.DEMO_ADMIN_MODE
process.env.UPLOAD_DIR = path.join(tmp, 'uploads')
process.env.DATA_DIR = path.join(tmp, 'db')
process.env.CLIENT_ORIGIN = 'https://exhibitx.example'
delete process.env.GEMINI_API_KEY; delete process.env.ANTHROPIC_API_KEY; delete process.env.MONGODB_URI

const { createFileStore } = await import('../src/store/fileStore.js')
const { createApp } = await import('../src/app.js')
let server, base, token

before(async () => {
  const store = await createFileStore(process.env.DATA_DIR)
  server = createApp({ store }).listen(0)
  base = 'http://127.0.0.1:' + server.address().port
})
after(() => { server.close(); fs.rmSync(tmp, { recursive: true, force: true }) })

const call = (p, { method = 'GET', body, auth, headers = {}, raw } = {}) => fetch(base + p, {
  method, headers: { ...(body && !raw ? { 'Content-Type': 'application/json' } : {}), ...(auth ? { Authorization: 'Bearer ' + auth } : {}), ...headers },
  body: raw ?? (body ? JSON.stringify(body) : undefined),
})

test('status reports honest configuration', async () => {
  const j = await (await call('/api/status')).json()
  assert.equal(j.ok, true); assert.equal(j.ai, false); assert.equal(j.recognition, false); assert.equal(j.adminConfigured, true); assert.equal(j.storage, 'file')
})

test('AI chat and recognition say "not configured" instead of faking answers', async () => {
  const r = await call('/api/chat', { method: 'POST', body: { messages: [{ role: 'user', content: 'hi' }] } })
  assert.equal(r.status, 503); assert.equal((await r.json()).error, 'AI_NOT_CONFIGURED')
  const r2 = await call('/api/recognize', { method: 'POST', body: {} })
  assert.equal(r2.status, 503)
})

test('events: validates type and slug, accepts good events', async () => {
  assert.equal((await call('/api/events', { method: 'POST', body: { type: 'hack' } })).status, 400)
  assert.equal((await call('/api/events', { method: 'POST', body: { type: 'page_view', slug: '../etc' } })).status, 400)
  assert.equal((await call('/api/events', { method: 'POST', body: { type: 'monument_view', slug: 'taj-mahal', visitorId: 'v1', meta: { country: 'India', category: 'Mausoleum' } } })).status, 204)
  assert.equal((await call('/api/events', { method: 'POST', body: { type: 'quiz_complete', visitorId: 'v1', meta: { score: 4, total: 5 } } })).status, 204)
})

test('quiz scores are calculated on the server and cannot be faked', async () => {
  const { questions } = await (await call('/api/quiz')).json()
  assert.ok(questions.length >= 20)
  const answers = questions.slice(0, 4).map((q, i) => ({ id: q.id, choice: i < 3 ? q.answer : (q.answer + 1) % q.options.length }))
  const r = await call('/api/scores', { method: 'POST', body: { name: 'Asha', answers, score: 999 } })
  assert.equal(r.status, 201)
  const j = await r.json(); assert.equal(j.score, 3); assert.equal(j.total, 4); assert.equal(j.pct, 75); assert.equal(j.rank, 1)
  assert.equal((await call('/api/scores', { method: 'POST', body: { name: 'A', answers } })).status, 400) // name too short
  assert.equal((await call('/api/scores', { method: 'POST', body: { name: 'Bob', answers: [{ id: 'nope', choice: 0 }] } })).status, 400)
  assert.equal((await call('/api/scores', { method: 'POST', body: { name: 'Bob', answers: [answers[0], answers[0]] } })).status, 400) // repeated question
  const lb = await (await call('/api/leaderboard')).json()
  assert.equal(lb.entries[0].name, 'Asha')
})

test('admin routes reject missing, invalid and wrong credentials', async () => {
  assert.equal((await call('/api/admin/analytics')).status, 401)
  assert.equal((await call('/api/admin/analytics', { auth: 'not-a-token' })).status, 401)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', body: { slug: 'x-y', name: 'X', blurb: 'long enough description here' } })).status, 401)
  assert.equal((await call('/api/admin/quiz', { method: 'POST', body: {} })).status, 401)
  assert.equal((await call('/api/admin/upload', { method: 'POST' })).status, 401)
  assert.equal((await call('/api/auth/login', { method: 'POST', body: { username: 'tester', password: 'wrong' } })).status, 401)
  const r = await call('/api/auth/login', { method: 'POST', body: { username: 'tester', password: 'correct-horse-battery' } })
  assert.equal(r.status, 200)
  token = (await r.json()).token
  assert.ok(token.split('.').length === 3)
})

test('admin analytics counts real events', async () => {
  const j = await (await call('/api/admin/analytics?range=7', { auth: token })).json()
  assert.equal(j.totalEvents, 2); assert.equal(j.monumentViews, 1); assert.equal(j.avgQuizPct, 80)
  assert.equal(j.topMonuments[0].slug, 'taj-mahal'); assert.equal(j.perDay.length, 7)
})

test('admin monument management with validation', async () => {
  const ok = { slug: 'hawa-mahal', name: 'Hawa Mahal', region: 'India', blurb: 'A palace in Jaipur with a honeycomb facade.', lat: 26.9239, lng: 75.8267, model: 'hawa.glb' }
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: { ...ok, slug: 'Bad Slug' } })).status, 400)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: { ...ok, slug: 'taj-mahal' } })).status, 400)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: { ...ok, image: 'javascript:alert(1)' } })).status, 400)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: { ...ok, model: 'http://evil.example/x.exe' } })).status, 400)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: { ...ok, lat: 999 } })).status, 400)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: ok })).status, 201)
  assert.equal((await call('/api/admin/monuments', { method: 'POST', auth: token, body: ok })).status, 409)
  assert.equal((await call('/api/admin/monuments/taj-mahal', { method: 'PUT', auth: token, body: { name: 'Taj Mahal', blurb: 'An edited description for the test.' } })).status, 200)
  assert.equal((await call('/api/admin/monuments/qutub-minar', { method: 'DELETE', auth: token })).status, 204)
  let db = await (await call('/api/monuments')).json()
  assert.equal(db.custom.length, 1); assert.ok(db.hidden.includes('qutub-minar')); assert.ok(db.overrides['taj-mahal'])
  assert.equal((await call('/api/admin/monuments/qutub-minar/restore', { method: 'POST', auth: token })).status, 204)
  assert.equal((await call('/api/admin/monuments/hawa-mahal', { method: 'DELETE', auth: token })).status, 204)
  db = await (await call('/api/monuments')).json()
  assert.equal(db.custom.length, 0); assert.equal(db.hidden.length, 0)
  assert.equal((await call('/api/admin/monuments/not-real', { method: 'DELETE', auth: token })).status, 404)
})

test('admin quiz management', async () => {
  const q = { q: 'Which city is home to the Hawa Mahal?', options: ['Jaipur', 'Agra', 'Delhi'], answer: 0, explain: 'Jaipur.' }
  assert.equal((await call('/api/admin/quiz', { method: 'POST', auth: token, body: { ...q, answer: 7 } })).status, 400)
  const r = await call('/api/admin/quiz', { method: 'POST', auth: token, body: q })
  assert.equal(r.status, 201)
  const { id } = await r.json()
  assert.equal((await call('/api/admin/quiz/' + id, { method: 'PUT', auth: token, body: { ...q, explain: 'Updated.' } })).status, 200)
  assert.equal((await call('/api/admin/quiz/' + id, { method: 'DELETE', auth: token })).status, 204)
  assert.equal((await call('/api/admin/quiz/' + id, { method: 'DELETE', auth: token })).status, 404)
})

test('uploads accept only real images and are served back', async () => {
  const send = async (bytes, name = 'a.png') => {
    const form = new FormData(); form.append('image', new Blob([bytes]), name)
    return fetch(base + '/api/admin/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form })
  }
  assert.equal((await send(Buffer.from('<?php echo 1; ?>'), 'shell.png')).status, 400) // wrong contents, even with an image name
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(40)])
  const r = await send(png)
  assert.equal(r.status, 201)
  const { url } = await r.json()
  assert.match(url, /^\/uploads\/[a-f0-9-]{36}\.png$/)
  const got = await fetch(base + url)
  assert.equal(got.status, 200); assert.equal(got.headers.get('cross-origin-resource-policy'), 'cross-origin')
  assert.equal((await fetch(base + '/uploads/../package.json')).status === 200, false)
})

test('CORS only allows the configured website', async () => {
  const good = await call('/api/status', { headers: { Origin: 'https://exhibitx.example' } })
  assert.equal(good.headers.get('access-control-allow-origin'), 'https://exhibitx.example')
  const evil = await call('/api/status', { headers: { Origin: 'https://evil.example' } })
  assert.equal(evil.headers.get('access-control-allow-origin'), null)
})

test('bad JSON and unknown routes give clean errors', async () => {
  const r = await call('/api/events', { method: 'POST', raw: '{not json', headers: { 'Content-Type': 'application/json' } })
  assert.equal(r.status, 400)
  assert.equal((await call('/api/nothing')).status, 404)
})

test('admin health and activity log need a login, then report real data', async () => {
  assert.equal((await call('/api/admin/health')).status, 401)
  assert.equal((await call('/api/admin/activity')).status, 401)
  const t = (await (await call('/api/auth/login', { method: 'POST', body: { username: 'tester', password: 'correct-horse-battery' } })).json()).token
  const h = await (await call('/api/admin/health', { auth: t })).json()
  assert.equal(h.ok, true); assert.equal(h.storage.writable, true); assert.equal(h.ai.configured, false)
  const a = await (await call('/api/admin/activity', { auth: t })).json()
  assert.ok(a.entries.some(e => e.action === 'login ok'))
  assert.ok(!JSON.stringify(a).includes('correct-horse-battery'))
})

test('admin changes are written to the activity log', async () => {
  const t = (await (await call('/api/auth/login', { method: 'POST', body: { username: 'tester', password: 'correct-horse-battery' } })).json()).token
  const r = await call('/api/admin/quiz', { method: 'POST', auth: t, body: { q: 'Which city is the Colosseum in?', options: ['Rome', 'Athens'], answer: 0 } })
  assert.equal(r.status, 201)
  let found = false
  for (let i = 0; i < 20 && !found; i++) { // the log is written just after the response, so give it a moment
    await new Promise(res => setTimeout(res, 50))
    found = (await (await call('/api/admin/activity', { auth: t })).json()).entries.some(e => e.action === 'POST /quiz')
  }
  assert.ok(found, 'POST /quiz should be in the activity log')
})

const login = async (username, password) => call('/api/auth/login', { method: 'POST', body: { username, password } })

test('demo admin: can use admin screens, but safe mode blocks delete, upload and feature switching', async () => {
  assert.equal((await login('demo', 'wrong')).status, 401)
  const r = await login('demo', 'demo-pass-for-tests')
  assert.equal(r.status, 200)
  const { token: t, role } = await r.json()
  assert.equal(role, 'demo')
  assert.equal((await (await call('/api/admin/me', { auth: t })).json()).role, 'demo')
  assert.equal((await call('/api/admin/health', { auth: t })).status, 200)
  assert.equal((await call('/api/admin/analytics?range=7', { auth: t })).status, 200)
  const q = await call('/api/admin/quiz', { method: 'POST', auth: t, body: { q: 'Which river flows past the Taj Mahal?', options: ['Yamuna', 'Ganga'], answer: 0 } })
  assert.equal(q.status, 201)
  const created = await q.json()
  const del = await call('/api/admin/quiz/' + created.id, { method: 'DELETE', auth: t })
  assert.equal(del.status, 403); assert.equal((await del.json()).error, 'DEMO_RESTRICTED')
  assert.equal((await call('/api/admin/features/quiz', { method: 'PUT', auth: t, body: { enabled: false } })).status, 403)
  assert.equal((await call('/api/admin/upload', { method: 'POST', auth: t, body: '', raw: true })).status, 403)
})

test('feature switches: real admin can switch features off and on, visitors see the result', async () => {
  const t = (await (await login('tester', 'correct-horse-battery')).json()).token
  assert.equal((await call('/api/admin/features/quiz', { method: 'PUT', body: { enabled: false } })).status, 401)
  assert.equal((await call('/api/admin/features/quiz', { method: 'PUT', auth: t, body: { enabled: false } })).status, 200)
  assert.deepEqual((await (await call('/api/features')).json()).disabled, ['quiz'])
  assert.equal((await call('/api/admin/features/admin', { method: 'PUT', auth: t, body: { enabled: false } })).status, 400)
  assert.equal((await call('/api/admin/features/nope', { method: 'PUT', auth: t, body: { enabled: false } })).status, 400)
  assert.equal((await call('/api/admin/features/quiz', { method: 'PUT', auth: t, body: { enabled: 'no' } })).status, 400)
  assert.equal((await call('/api/admin/features/quiz', { method: 'PUT', auth: t, body: { enabled: true } })).status, 200)
  assert.deepEqual((await (await call('/api/features')).json()).disabled, [])
})
