import { HttpError } from './validate.js'

export const notFound = (req, res) => res.status(404).json({ error: 'NOT_FOUND', message: 'No such API route.' })

// Last-resort error handler: never leaks stack traces or secrets to the browser.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.code, message: err.message })
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'TOO_LARGE', message: 'The request is too large.' })
  if (err?.name === 'MulterError') return res.status(400).json({ error: 'UPLOAD_ERROR', message: err.code === 'LIMIT_FILE_SIZE' ? 'The file is too large (limit 5 MB).' : 'Upload failed.' })
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error: 'BAD_JSON', message: 'The request body is not valid JSON.' })
  console.error('Unexpected error:', err?.message || err)
  res.status(500).json({ error: 'SERVER_ERROR', message: 'Something went wrong on the server.' })
}
