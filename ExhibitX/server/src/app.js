import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import fs from 'node:fs'
import { config } from './config.js'
import { publicRoutes } from './routes/public.js'
import { adminRoutes } from './routes/admin.js'
import { errorHandler, notFound } from './middleware/errors.js'

// "*.vercel.app" style entries in CLIENT_ORIGIN match any sub-domain.
function originAllowed(origin, allowed) {
  return allowed.some(a => a === origin || (a.startsWith('*.') && new URL(origin).hostname.endsWith(a.slice(1))))
}

export function createApp({ store }) {
  const app = express()
  app.set('trust proxy', 1) // Render / Vercel sit behind a proxy: needed so rate limits see the real visitor IP
  app.disable('x-powered-by')
  // crossOriginResourcePolicy: uploaded images must be loadable from the website's own domain.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))
  app.use(cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true) // non-browser clients (curl, health checks)
      try { cb(null, originAllowed(origin, config.clientOrigins)) } catch { cb(null, false) }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  }))
  app.use(express.json({ limit: '100kb' }))
  app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'RATE_LIMITED', message: 'Too many requests.' } }))

  fs.mkdirSync(config.uploadDir, { recursive: true })
  app.use('/uploads', express.static(config.uploadDir, { maxAge: '7d', index: false, dotfiles: 'deny' }))

  app.get('/', (req, res) => res.json({ name: 'ExhibitX API', status: 'running', docs: 'See README. Try GET /api/status' }))
  app.use('/api', publicRoutes({ store }))
  app.use('/api', adminRoutes({ store }))
  app.use(notFound)
  app.use(errorHandler)
  return app
}
