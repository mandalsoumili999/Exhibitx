// Small input-cleaning helpers (no extra libraries). Every route validates its input with these.
export class HttpError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code }
}
export const bad = message => new HttpError(400, 'BAD_REQUEST', message)

// Removes control characters and trims. Returns '' for non-strings.
export const cleanStr = (v, max = 200) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : '')
export const cleanText = (v, max = 4000) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '')
export const isSlug = v => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 60
export const isNum = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max
