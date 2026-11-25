import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MonumentCard, PageHeader, StatusBadge } from '../../components/Common'
import { recognizeImage } from '../../services/ai'
import { usePlaces } from '../../services/monuments'
import { useBackendStatus } from '../../hooks/useBackendStatus'
import { usePageTitle } from '../../hooks/usePageTitle'
import { track } from '../../services/analytics'

// Shrinks big phone photos before upload (max 1280 px, JPEG). Smaller uploads are faster and cheaper.
function shrink(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight))
      const c = document.createElement('canvas')
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      c.toBlob(b => (b ? resolve(new File([b], 'photo.jpg', { type: 'image/jpeg' })) : reject(new Error('Could not process the image.'))), 'image/jpeg', 0.85)
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a readable image.')) }
    img.src = url
  })
}

export default function RecognitionPage() {
  usePageTitle('AI monument recognition')
  const { places } = usePlaces()
  const { status } = useBackendStatus()
  const configured = Boolean(status?.recognition)
  const input = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const choose = e => {
    const f = e.target.files?.[0]
    if (!f) return
    setResult(null); setError('')
    if (!f.type.startsWith('image/')) { setError('Please choose an image file (JPG, PNG or WebP).'); return }
    setFile(f)
    setPreview(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(f) })
  }

  const identify = async () => {
    setBusy(true); setError(''); setResult(null)
    try {
      const small = await shrink(file)
      const r = await recognizeImage(small)
      setResult(r)
      track('recognize_use', { slug: r.match?.slug || undefined })
    } catch (e) {
      setError(e.status === 503 ? 'Recognition is not configured on the server yet, so no identification was made.' : e.status === 0 ? 'The server could not be reached. Recognition needs the ExhibitX backend.' : e.message)
    } finally { setBusy(false) }
  }

  const matched = result?.match?.slug ? places.find(p => p.slug === result.match.slug) : null
  const related = matched ? places.filter(p => p.region === matched.region && p.slug !== matched.slug).slice(0, 3) : []

  return (
    <>
      <PageHeader eyebrow="AI experiences" title="AI monument recognition" lead="Upload a photo or take one with your camera and the AI will try to tell you which of the museum’s monuments it shows.">
        <div className="x-row" style={{ marginTop: '0.8rem' }}>{status === null ? <span className="x-status bad">Backend not connected</span> : <StatusBadge status={configured ? 'available' : 'api'} />}</div>
      </PageHeader>
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {!configured && (
          <div className="x-alert warn" role="status"><strong>Demo upload only.</strong> Live recognition needs an AI provider key on the server (README, “AI setup”). You can try the upload below, but no identification will be made and no result is invented.</div>
        )}
        <div className="x-grid two" style={{ alignItems: 'start' }}>
          <div className="x-card gold x-stack">
            <h2 className="x-h3">1. Choose a photo</h2>
            <input ref={input} className="x-sr" id="rec-file" type="file" accept="image/*" capture="environment" onChange={choose} />
            <div className="x-row">
              <label className="x-btn primary" htmlFor="rec-file" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.current?.click() } }}>📷 Take or upload a photo</label>
              {file && <button className="x-btn" onClick={() => { setFile(null); setPreview(''); setResult(null); input.current.value = '' }}>Remove</button>}
            </div>
            {preview ? <img src={preview} alt="Your selected photo" style={{ borderRadius: 12, maxHeight: 320, objectFit: 'contain', background: '#000' }} /> : <div className="x-empty">No photo selected yet.</div>}
            <button className="x-btn primary" onClick={identify} disabled={!file || busy || !configured}>{busy ? 'Identifying…' : '2. Identify monument'}</button>
            <p className="x-small x-muted">Privacy: the photo is sent through our server to the AI provider to identify it. It is not stored by ExhibitX.</p>
          </div>

          <div className="x-card x-stack" aria-live="polite">
            <h2 className="x-h3">Result</h2>
            {error && <div className="x-alert err" role="alert">{error}</div>}
            {!result && !error && <p className="x-muted">{busy ? 'Looking at your photo…' : 'The result will appear here.'}</p>}
            {result && (matched ? (
              <>
                <div className="x-alert ok"><strong>Possible match: {matched.name}</strong><br />{result.match.reason}</div>
                {typeof result.match.confidence === 'number' && <p className="x-small">Confidence reported by the recognition service: {Math.round(result.match.confidence * 100)}%</p>}
                <Link className="x-btn primary small" to={'/place/' + matched.slug}>Open {matched.name}</Link>
              </>
            ) : (
              <div className="x-alert warn"><strong>No monument from this museum was recognised.</strong><br />{result.match?.reason || 'The photo may not show one of the museum’s monuments, or it may be unclear.'}</div>
            ))}
            {result && <p className="x-small x-muted">AI identification can be wrong. Treat it as a suggestion.</p>}
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="rel"><h2 className="x-h2" id="rel" style={{ marginBottom: '0.8rem' }}>Related monuments</h2><div className="x-grid">{related.map(p => <MonumentCard key={p.slug} place={p} />)}</div></section>
        )}
      </div>
    </>
  )
}
