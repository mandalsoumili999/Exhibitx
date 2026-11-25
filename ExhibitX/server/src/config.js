// All settings come from environment variables (see ../.env.example). Nothing secret is written in the code.
import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const env = process.env
const list = v => (v || '').split(',').map(s => s.trim()).filter(Boolean)

const jwtSecret = env.JWT_SECRET || ''
// The admin password can be given as plain text (ADMIN_PASSWORD) or, better, as a scrypt hash (ADMIN_PASSWORD_HASH, see `npm run hash-password`).
const adminConfigured = Boolean(env.ADMIN_USERNAME && (env.ADMIN_PASSWORD || env.ADMIN_PASSWORD_HASH) && jwtSecret.length >= 16)

// Optional DEMO admin account (for presentations). Nothing is hardcoded: it exists only when these variables are set.
// DEMO_ADMIN_MODE=safe (default): the demo can see and use every admin screen but cannot delete, upload or switch features on/off.
// DEMO_ADMIN_MODE=full: the demo can do everything an admin can. Use this only on your own computer.
const demoConfigured = Boolean(adminConfigured && env.DEMO_ADMIN_USERNAME && (env.DEMO_ADMIN_PASSWORD || env.DEMO_ADMIN_PASSWORD_HASH))

// Which AI provider has a key? The first one configured wins unless AI_PROVIDER says otherwise.
function pickProvider() {
  const want = (env.AI_PROVIDER || '').toLowerCase()
  const has = { gemini: Boolean(env.GEMINI_API_KEY), anthropic: Boolean(env.ANTHROPIC_API_KEY) }
  if (want && has[want]) return want
  return has.gemini ? 'gemini' : has.anthropic ? 'anthropic' : null
}

export const config = {
  port: Number(env.PORT) || 5000,
  isProd: env.NODE_ENV === 'production',
  clientOrigins: list(env.CLIENT_ORIGIN).length ? list(env.CLIENT_ORIGIN) : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173'],
  jwtSecret,
  adminUser: env.ADMIN_USERNAME || '',
  adminPass: env.ADMIN_PASSWORD || '',
  adminPassHash: env.ADMIN_PASSWORD_HASH || '',
  adminConfigured,
  demoUser: env.DEMO_ADMIN_USERNAME || '',
  demoPass: env.DEMO_ADMIN_PASSWORD || '',
  demoPassHash: env.DEMO_ADMIN_PASSWORD_HASH || '',
  demoConfigured,
  demoMode: env.DEMO_ADMIN_MODE === 'full' ? 'full' : 'safe',
  ai: {
    provider: pickProvider(),
    geminiKey: env.GEMINI_API_KEY || '',
    geminiBase: env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com', // overridable so tests can use a fake provider
    geminiModel: env.GEMINI_MODEL || 'gemini-3.8-flash', // Google tells new projects to use gemini-3.8-flash or gemini-3.5-flash-lite (2.5 models are limited to existing users)
    geminiFallbackModel: env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite', // used when the main model is overloaded (503) or not found
    anthropicKey: env.ANTHROPIC_API_KEY || '',
    anthropicBase: env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com',
    anthropicModel: env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
  },
  mongoUri: env.MONGODB_URI || '',
  dataDir: env.DATA_DIR || path.join(root, 'data', 'db'),
  uploadDir: env.UPLOAD_DIR || path.join(root, 'uploads'),
}
