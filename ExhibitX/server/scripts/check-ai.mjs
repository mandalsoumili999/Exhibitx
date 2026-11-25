// Tests your REAL Gemini key and model with two tiny calls (text, then image). Run it on your computer:
//   PowerShell:  cd server ; npm run check-ai
// It prints OK or the exact problem. It never prints your key.
import { config } from '../src/config.js'
import { chat, vision, aiConfigured } from '../src/services/ai.js'

if (!aiConfigured()) { console.error('No AI key found. Put GEMINI_API_KEY in server/.env first.'); process.exit(1) }
console.log(`Provider: ${config.ai.provider}   Model: ${config.ai.provider === 'gemini' ? config.ai.geminiModel : config.ai.anthropicModel}`)
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==' // 1x1 pixel
try {
  const t = await chat({ system: 'Answer in one short sentence.', messages: [{ role: 'user', content: 'Who built the Taj Mahal?' }], maxTokens: 80 })
  console.log('TEXT  OK:', t.slice(0, 120))
  const v = await vision({ system: 'Reply with JSON only: {"ok": true}', prompt: 'Return the JSON.', image: { mime: 'image/png', base64: png } })
  console.log('IMAGE OK:', v.slice(0, 80) || '(empty reply, but the call worked)')
} catch (e) {
  console.error('FAILED:', e.code || '', e.message)
  process.exit(1)
}
