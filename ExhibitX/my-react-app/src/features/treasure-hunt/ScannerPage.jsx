import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import jsQR from 'jsqr'
import { PageHeader } from '../../components/Common'
import { usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'

// In-app QR scanner (camera + jsQR). It accepts any QR code whose path is /place/<slug> for a monument in this museum
// and opens that page ON THIS WEBSITE with ?qr=1, which counts the find for the treasure hunt.
export default function ScannerPage() {
  usePageTitle('Scan a QR code')
  const { places } = usePlaces()
  const navigate = useNavigate()
  const video = useRef(null)
  const [msg, setMsg] = useState('Starting the camera…')
  const [problem, setProblem] = useState('')
  const found = useRef(false)

  // Turns the text inside a QR code into a place page, or explains why it is not one of ours.
  const handleText = useCallback(text => {
    if (found.current) return true
    try {
      const u = new URL(text, window.location.href)
      const m = u.pathname.match(/^\/place\/([^/]+)\/?$/)
      const slug = m && decodeURIComponent(m[1])
      if (slug && places.some(p => p.slug === slug)) {
        found.current = true
        navigate('/place/' + slug + '?qr=1')
        return true
      }
    } catch { /* not a URL */ }
    setMsg('That QR code is not one of this museum’s monument codes.')
    return false
  }, [navigate, places])

  useEffect(() => {
    if (!navigator.mediaDevices?.getUserMedia) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProblem(window.isSecureContext ? 'This browser cannot access a camera.' : 'Camera scanning needs a secure (HTTPS) address. Use the deployed website, or open your phone’s normal camera app and scan the QR code.')
      return
    }
    let stream, timer, stop = false
    const canvas = document.createElement('canvas')
    const g = canvas.getContext('2d', { willReadFrequently: true })
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
      if (stop) { s.getTracks().forEach(t => t.stop()); return }
      stream = s
      video.current.srcObject = s
      video.current.play()
      setMsg('Point your camera at a museum QR code.')
      const tick = () => {
        if (stop || found.current) return
        const v = video.current
        if (v && v.videoWidth) {
          canvas.width = v.videoWidth; canvas.height = v.videoHeight
          g.drawImage(v, 0, 0)
          const d = g.getImageData(0, 0, canvas.width, canvas.height)
          const r = jsQR(d.data, canvas.width, canvas.height)
          if (r?.data) handleText(r.data)
        }
        timer = setTimeout(tick, 150)
      }
      tick()
    }).catch(err => {
      setProblem(err?.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in your browser’s site settings and reload this page, or scan from a photo below.'
        : err?.name === 'NotFoundError' ? 'No camera was found on this device. You can scan from a photo below.'
        : 'The camera could not be started. You can scan from a photo below.')
    })
    return () => { stop = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()) }
  }, [handleText])

  // Fallback: decode a QR code from a picture the visitor picks.
  const fromPhoto = e => {
    const file = e.target.files?.[0]
    if (!file) return
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
      const g = c.getContext('2d'); g.drawImage(img, 0, 0)
      const d = g.getImageData(0, 0, c.width, c.height)
      const r = jsQR(d.data, c.width, c.height)
      if (!r) setMsg('No QR code was found in that picture. Try a clearer, closer photo.')
      else handleText(r.data)
      URL.revokeObjectURL(img.src)
    }
    img.onerror = () => setMsg('That file could not be read as an image.')
    img.src = URL.createObjectURL(file)
  }

  return (
    <>
      <PageHeader eyebrow="Treasure hunt" title="Scan a QR code" lead="Scan the code beside a monument to open it and unlock its clue." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {problem ? <div className="x-alert err" role="alert">{problem}</div> : (
          <div className="x-scan">
            <video ref={video} playsInline muted aria-label="Camera preview for QR scanning" />
            <div className="x-scan-frame" aria-hidden="true" />
          </div>
        )}
        <p className="x-alert info" role="status">{problem ? 'Camera unavailable.' : msg}</p>
        <label className="x-field" style={{ maxWidth: '26rem' }}>
          <span>Or scan from a photo of the QR code</span>
          <input className="x-input" type="file" accept="image/*" capture="environment" onChange={fromPhoto} />
        </label>
        <div>
          <h2 className="x-h3" style={{ marginBottom: '0.5rem' }}>No camera? Open a monument directly</h2>
          <div className="x-row">{places.slice(0, 6).map(p => <Link key={p.slug} className="x-chip" to={'/place/' + p.slug}>{p.name}</Link>)}<Link className="x-chip" to="/explore">More…</Link></div>
        </div>
      </div>
    </>
  )
}
