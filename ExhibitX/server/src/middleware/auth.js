import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'
import { config } from '../config.js'

const sha = s => crypto.createHash('sha256').update(String(s)).digest()
// Compare secrets without leaking how many characters matched (constant-time).
export const safeEqual = (a, b) => crypto.timingSafeEqual(sha(a), sha(b))

// Password hashes look like  scrypt$<salt hex>$<hash hex>  and are made by scripts/hash-password.mjs.
export function hashPassword(password, salt = crypto.randomBytes(16)) {
  const hash = crypto.scryptSync(String(password), salt, 64)
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`
}
export function verifyPassword(password, stored) {
  const [kind, saltHex, hashHex] = String(stored).split('$')
  if (kind !== 'scrypt' || !saltHex || !hashHex) return false
  const expected = Buffer.from(hashHex, 'hex')
  const actual = crypto.scryptSync(String(password), Buffer.from(saltHex, 'hex'), expected.length)
  return crypto.timingSafeEqual(actual, expected)
}
// Returns 'admin', 'demo' or null. Every check always runs (bitwise &), so timing does not reveal which part was wrong.
export function checkLogin(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return null
  const adminOk = (safeEqual(username, config.adminUser) & (config.adminPassHash ? verifyPassword(password, config.adminPassHash) : safeEqual(password, config.adminPass))) === 1
  const demoOk = config.demoConfigured && (safeEqual(username, config.demoUser) & (config.demoPassHash ? verifyPassword(password, config.demoPassHash) : safeEqual(password, config.demoPass))) === 1
  return adminOk ? 'admin' : demoOk ? 'demo' : null
}

export const signAdminToken = (role = 'admin') => jwt.sign({ role }, config.jwtSecret, { expiresIn: '2h', algorithm: 'HS256' })

// Every /api/admin/* route goes through this. This, not the hidden buttons in the website, is what protects the admin area.
export function requireAdmin(req, res, next) {
  if (!config.adminConfigured) return res.status(503).json({ error: 'ADMIN_NOT_CONFIGURED', message: 'Admin is not configured on the server.' })
  const m = (req.headers.authorization || '').match(/^Bearer (.+)$/)
  if (!m) return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Please sign in.' })
  try {
    const payload = jwt.verify(m[1], config.jwtSecret, { algorithms: ['HS256'] })
    if (payload.role !== 'admin' && !(payload.role === 'demo' && config.demoConfigured)) throw new Error('not allowed')
    req.role = payload.role
    next()
  } catch {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'Your session is invalid or has expired. Please sign in again.' })
  }
}
