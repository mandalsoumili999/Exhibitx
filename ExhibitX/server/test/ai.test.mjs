// Tests the AI code paths against a FAKE provider (no real key, no internet). This checks that we send the right
// instructions and facts, validate input, and turn provider answers/errors into clean responses.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import http from 'node:http'

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'exhibitx-ai-'))
const seen = []
let mode = 'ok'
const fake = http.createServer((req, res) => {
  let body = ''
  req.on('data', c => (body += c))
  req.on('end', () => {
    seen.push({ url: req.url, key: req.headers['x-goog-api-key'], body: JSON.parse(body || '{}') })
    if (mode === 'busy' && req.url.includes('busy-model')) { res.writeHead(503); return res.end('{}') }
    if (mode === 'rate') { res.writeHead(429); return res.end('{}') }
    if (mode === 'auth') { res.writeHead(403); return res.end('{}') }
    const wantsJson = JSON.stringify(seen.at(-1).body).includes('inline_data')
    const text = wantsJson ? '{"slug":"taj-mahal","reason":"White marble dome and four minarets."}' : 'The Taj Mahal was commissioned by Shah Jahan.'
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }))
  })
})
await new Promise(r => fake.listen(0, r))

process.env.ADMIN_USERNAME = 'tester'; process.env.ADMIN_PASSWORD = 'correct-horse-battery'; process.env.JWT_SECRET = 'a-long-random-test-secret-value'
process.env.GEMINI_API_KEY = 'test-key-123'
process.env.GEMINI_MODEL = 'busy-model'; process.env.GEMINI_FALLBACK_MODEL = 'backup-model'
process.env.GEMINI_BASE_URL = 'http://127.0.0.1:' + fake.address().port
process.env.DATA_DIR = path.join(tmp, 'db'); process.env.UPLOAD_DIR = path.join(tmp, 'uploads')
delete process.env.ANTHROPIC_API_KEY; delete process.env.MONGODB_URI

const { createFileStore } = await import('../src/store/fileStore.js')
const { createApp } = await import('../src/app.js')
let server, base
before(async () => { server = createApp({ store: await createFileStore(process.env.DATA_DIR) }).listen(0); base = 'http://127.0.0.1:' + server.address().port })
after(() => { server.close(); fake.close(); fs.rmSync(tmp, { recursive: true, force: true }) })

const post = (p, body) => fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

test('status shows AI configured, and the key is never exposed', async () => {
  const text = await (await fetch(base + '/api/status')).text()
  const j = JSON.parse(text)
  assert.equal(j.ai, true); assert.equal(j.aiProvider, 'gemini')
  assert.ok(!text.includes('test-key-123'))
})

test('guide chat sends monument facts, the key header and the conversation to the provider', async () => {
  mode = 'ok'; seen.length = 0
  const r = await post('/api/chat', { slug: 'taj-mahal', lang: 'en', messages: [{ role: 'user', content: 'Who built it?' }] })
  assert.equal(r.status, 200)
  assert.equal((await r.json()).reply, 'The Taj Mahal was commissioned by Shah Jahan.')
  const call = seen[0]
  assert.equal(call.key, 'test-key-123')
  const system = call.body.systemInstruction.parts[0].text
  assert.match(system, /CURRENT MONUMENT: Taj Mahal/); assert.match(system, /Never invent dates/)
  assert.equal(call.body.contents[0].role, 'user')
})

test('Hindi and persona prompts', async () => {
  seen.length = 0
  await post('/api/chat', { lang: 'hi', messages: [{ role: 'user', content: 'ताजमहल?' }] })
  assert.match(seen[0].body.systemInstruction.parts[0].text, /Hindi \(Devanagari/)
  await post('/api/chat', { persona: 'shah-jahan', messages: [{ role: 'user', content: 'Why the Taj?' }] })
  const sys = seen[1].body.systemInstruction.parts[0].text
  assert.match(sys, /FICTIONAL AI simulation of Shah Jahan/); assert.match(sys, /Never invent specific quotations/)
})

test('chat validates input', async () => {
  assert.equal((await post('/api/chat', { messages: [] })).status, 400)
  assert.equal((await post('/api/chat', { messages: [{ role: 'system', content: 'x' }] })).status, 400)
  assert.equal((await post('/api/chat', { messages: [{ role: 'assistant', content: 'x' }] })).status, 400)
  assert.equal((await post('/api/chat', { slug: 'not-real', messages: [{ role: 'user', content: 'x' }] })).status, 400)
  assert.equal((await post('/api/chat', { persona: 'nobody', messages: [{ role: 'user', content: 'x' }] })).status, 400)
  assert.equal((await post('/api/chat', { messages: Array.from({ length: 13 }, () => ({ role: 'user', content: 'x' })) })).status, 400)
})

test('provider problems become clean errors', async () => {
  mode = 'rate'
  const r = await post('/api/chat', { messages: [{ role: 'user', content: 'hi' }] })
  assert.equal(r.status, 429); assert.equal((await r.json()).error, 'AI_RATE_LIMIT')
  mode = 'auth'
  const r2 = await post('/api/chat', { messages: [{ role: 'user', content: 'hi' }] })
  assert.equal(r2.status, 502); assert.match((await r2.json()).message, /key/)
  mode = 'ok'
})

test('recognition returns a known monument slug and never a made-up confidence', async () => {
  mode = 'ok'; seen.length = 0
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(40)])
  const form = new FormData(); form.append('image', new Blob([png]), 'x.png')
  const r = await fetch(base + '/api/recognize', { method: 'POST', body: form })
  assert.equal(r.status, 200)
  const j = await r.json()
  assert.equal(j.match.slug, 'taj-mahal'); assert.equal(j.match.confidence, undefined)
  assert.ok(seen[0].body.contents[0].parts[1].inline_data.data.length > 10)
  const bad = new FormData(); bad.append('image', new Blob([Buffer.from('not an image')]), 'x.png')
  assert.equal((await fetch(base + '/api/recognize', { method: 'POST', body: bad })).status, 400)
})

test('trip plan: validates input and sends only the chosen monuments to the AI', async () => {
  mode = 'ok'; seen.length = 0
  const r = await post('/api/trip-plan', { slugs: ['taj-mahal', 'red-fort'], days: 2, interests: 'architecture', lang: 'en' })
  assert.equal(r.status, 200)
  assert.ok((await r.json()).plan.length > 5)
  const system = seen[0].body.systemInstruction.parts[0].text
  assert.match(system, /2-day visiting plan/); assert.match(system, /Do NOT invent opening hours/)
  assert.match(system, /Taj Mahal/); assert.doesNotMatch(system, /CURRENT MONUMENT: Colosseum/)
  assert.equal((await post('/api/trip-plan', { slugs: ['not-a-place'], days: 2 })).status, 400)
  assert.equal((await post('/api/trip-plan', { slugs: ['taj-mahal', 'taj-mahal'], days: 2 })).status, 400)
  assert.equal((await post('/api/trip-plan', { slugs: ['taj-mahal'], days: 99 })).status, 400)
})

test('overloaded main model (503): retried once, then the fallback model answers', async () => {
  mode = 'busy'; seen.length = 0
  const r = await post('/api/chat', { messages: [{ role: 'user', content: 'hi' }] })
  assert.equal(r.status, 200)
  assert.equal((await r.json()).reply, 'The Taj Mahal was commissioned by Shah Jahan.')
  const urls = seen.map(s => s.url)
  assert.equal(urls.filter(u => u.includes('busy-model')).length, 2) // first try + one retry
  assert.ok(urls.at(-1).includes('backup-model'))
  mode = 'ok'
})

test('admin "Test AI now" makes one real call and reports the model; needs a login', async () => {
  mode = 'ok'; seen.length = 0
  assert.equal((await post('/api/admin/ai-test', {})).status, 401)
  const t = (await (await post('/api/auth/login', { username: 'tester', password: 'correct-horse-battery' })).json()).token
  const r = await fetch(base + '/api/admin/ai-test', { method: 'POST', headers: { Authorization: 'Bearer ' + t } })
  assert.equal(r.status, 200)
  const j = await r.json()
  assert.equal(j.ok, true); assert.equal(j.provider, 'gemini'); assert.match(j.sample, /Taj Mahal/)
  assert.ok(!JSON.stringify(j).includes('test-key-123'))
})
