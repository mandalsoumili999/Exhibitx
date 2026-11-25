// Calls to the AI endpoints of the ExhibitX backend. API keys NEVER live in the browser: the server holds them.
import { api } from './api'

export const askAI = ({ messages, slug, lang, persona }) =>
  api('/api/chat', { method: 'POST', body: { messages, slug, lang, persona }, timeout: 45000 })

export function recognizeImage(file) {
  const form = new FormData()
  form.append('image', file)
  return api('/api/recognize', { method: 'POST', form, timeout: 60000 })
}
