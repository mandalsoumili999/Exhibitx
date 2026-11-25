// Talks to the AI provider (Google Gemini or Anthropic Claude). The API key stays on the server and is never sent to the browser.
import { config } from '../config.js'
import { HttpError } from '../middleware/validate.js'

export const aiConfigured = () => Boolean(config.ai.provider)

async function post(url, headers, body) {
  let res
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal: AbortSignal.timeout(40000) })
  } catch {
    throw new HttpError(502, 'AI_UNREACHABLE', 'The AI service could not be reached. Please try again.')
  }
  if (res.status === 429) throw new HttpError(429, 'AI_RATE_LIMIT', 'The AI service is busy or its free quota is used up. Please try again in a minute.')
  if (res.status === 503) throw new HttpError(503, 'AI_BUSY', 'The AI model is very busy right now. Please try again in a moment.')
  if (res.status === 404) throw new HttpError(502, 'AI_MODEL', 'The AI model name on the server was not found. The site owner needs to update GEMINI_MODEL.')
  if (res.status === 401 || res.status === 403) throw new HttpError(502, 'AI_AUTH', 'The AI key on the server was rejected. The site owner needs to check the API key.')
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    console.error('AI provider error', res.status, detail.slice(0, 300))
    throw new HttpError(502, 'AI_ERROR', 'The AI service returned an error. Please try again.')
  }
  return res.json()
}

// Gemini call with resilience: if the main model is overloaded (503) it is tried once more, then the fallback model is used.
// If the main model name is wrong (404) the fallback is used straight away.
const wait = ms => new Promise(r => setTimeout(r, ms))
export async function geminiGenerate(body) {
  const { geminiBase, geminiKey, geminiModel, geminiFallbackModel } = config.ai
  const call = model => post(`${geminiBase}/v1beta/models/${model}:generateContent`, { 'x-goog-api-key': geminiKey }, body)
  try { return await call(geminiModel) } catch (e) {
    const busy = e.code === 'AI_BUSY', missing = e.code === 'AI_MODEL'
    if (!busy && !missing) throw e
    if (busy) { await wait(config.ai.retryDelayMs ?? 1200); try { return await call(geminiModel) } catch (e2) { if (e2.code !== 'AI_BUSY') throw e2 } }
    if (!geminiFallbackModel || geminiFallbackModel === geminiModel) throw e
    return call(geminiFallbackModel)
  }
}

// messages: [{ role: 'user' | 'assistant', content }]
export async function chat({ system, messages, maxTokens = 600 }) {
  const { provider } = config.ai
  if (provider === 'gemini') {
    const data = await geminiGenerate(
      {
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
        generationConfig: { maxOutputTokens: maxTokens, temperature: 0.4 },
      }
    )
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim()
    if (!text) throw new HttpError(502, 'AI_EMPTY', 'The AI did not return an answer. Try rephrasing your question.')
    return text
  }
  if (provider === 'anthropic') {
    const data = await post(
      `${config.ai.anthropicBase}/v1/messages`,
      { 'x-api-key': config.ai.anthropicKey, 'anthropic-version': '2023-06-01' },
      { model: config.ai.anthropicModel, max_tokens: maxTokens, system, messages }
    )
    const text = data.content?.filter(c => c.type === 'text').map(c => c.text).join('').trim()
    if (!text) throw new HttpError(502, 'AI_EMPTY', 'The AI did not return an answer. Try rephrasing your question.')
    return text
  }
  throw new HttpError(503, 'AI_NOT_CONFIGURED', 'AI is not configured on the server.')
}

// Image + text -> text (used for monument recognition). `image` = { mime, base64 }.
export async function vision({ system, prompt, image }) {
  const { provider } = config.ai
  if (provider === 'gemini') {
    const data = await geminiGenerate(
      {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }, { inline_data: { mime_type: image.mime, data: image.base64 } }] }],
        generationConfig: { maxOutputTokens: 300, temperature: 0, responseMimeType: 'application/json' },
      }
    )
    return data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim() || ''
  }
  if (provider === 'anthropic') {
    const data = await post(
      `${config.ai.anthropicBase}/v1/messages`,
      { 'x-api-key': config.ai.anthropicKey, 'anthropic-version': '2023-06-01' },
      { model: config.ai.anthropicModel, max_tokens: 300, system, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: image.mime, data: image.base64 } }, { type: 'text', text: prompt }] }] }
    )
    return data.content?.filter(c => c.type === 'text').map(c => c.text).join('').trim() || ''
  }
  throw new HttpError(503, 'AI_NOT_CONFIGURED', 'AI is not configured on the server.')
}
