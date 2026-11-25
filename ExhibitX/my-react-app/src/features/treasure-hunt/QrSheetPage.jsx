import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { PageHeader } from '../../components/Common'
import { placeUrl } from '../../data/places'
import { usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'
import { APP_NAME } from '../../config'

// Printable QR codes, one per monument. They encode <your website>/place/<slug>?qr=1.
// The website address defaults to the page you are on, so after deployment the codes use your real domain.
export default function QrSheetPage() {
  usePageTitle('Printable QR codes')
  const { places } = usePlaces()
  const [base, setBase] = useState(() => localStorage.getItem('exhibitx.qrBase') || window.location.origin)
  const [imgs, setImgs] = useState({})
  const root = base.trim().replace(/\/+$/, '')

  useEffect(() => {
    try { localStorage.setItem('exhibitx.qrBase', base) } catch { /* private mode */ }
    let live = true
    Promise.all(places.map(p => QRCode.toDataURL(placeUrl(p.slug, { qr: true, base: root }), { width: 480, margin: 2, errorCorrectionLevel: 'M' }).then(u => [p.slug, u])))
      .then(a => live && setImgs(Object.fromEntries(a))).catch(() => {})
    return () => { live = false }
  }, [base, root, places])

  const isLocal = /localhost|127\.0\.0\.1|^https?:\/\/(192\.168|10\.)/.test(root)
  const bad = !/^https?:\/\/[^/]+/.test(root)

  return (
    <>
      <div className="x-noprint">
        <PageHeader eyebrow="Treasure hunt" title="QR codes for every monument" lead="Print this sheet and place each code next to its monument, poster or exhibit. Each code opens that monument on your website." />
        <div className="x-wrap x-stack">
          <div className="x-row">
            <label className="x-field" style={{ flex: '1 1 18rem' }}>
              <span>Website address used inside the codes</span>
              <input className="x-input" value={base} onChange={e => setBase(e.target.value)} inputMode="url" />
            </label>
            <button className="x-btn primary" style={{ alignSelf: 'flex-end' }} onClick={() => window.print()} disabled={bad}>Print sheet</button>
          </div>
          {bad && <div className="x-alert err" role="alert">Enter a full address starting with https://</div>}
          {isLocal && <div className="x-alert warn">This looks like a local address. Phones can open it only on the same Wi-Fi. Open this page on your deployed https website to make codes for real visitors.</div>}
        </div>
      </div>
      <div className="x-wrap" style={{ marginTop: '1.5rem' }}>
        <div className="x-qrgrid">
          {places.map(p => (
            <div key={p.slug} className="x-qrcard">
              {imgs[p.slug] ? <img src={imgs[p.slug]} alt={'QR code for ' + p.name} /> : <span className="x-spinner" />}
              <b>{p.name}</b>
              <span>Scan to explore in 3D and AR</span>
              <small>{APP_NAME}</small>
              {imgs[p.slug] && <a className="x-noprint x-small" download={p.slug + '-qr.png'} href={imgs[p.slug]}>Download PNG</a>}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
