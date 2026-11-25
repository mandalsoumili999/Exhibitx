import { useEffect, useState } from 'react'
import { HISTORICAL_INFO, historicalUrl, imageExists } from '../../data/assets'
import { EVENT_TYPES, TIMELINE } from '../../data/timeline'

// Slider: drag to reveal the historical image (left) over today's photo (right).
function ImageCompare({ then, now, thenLabel, nowLabel, alt }) {
  const [pos, setPos] = useState(50)
  return (
    <figure className="x-cmp">
      <div className="x-cmp-stage">
        <img src={now} alt={'Today: ' + alt} />
        <div className="x-cmp-then" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={then} alt={'Historical: ' + alt} />
        </div>
        <span className="x-chip x-cmp-l">{thenLabel}</span>
        <span className="x-chip x-cmp-r">{nowLabel}</span>
        <div className="x-cmp-bar" style={{ left: pos + '%' }} aria-hidden="true"><i>⇆</i></div>
      </div>
      <input className="x-cmp-range" type="range" min={0} max={100} value={pos} onChange={e => setPos(Number(e.target.value))} aria-label="Comparison slider: drag to reveal the historical image" />
    </figure>
  )
}

// Everything for one monument: slider (when a verified historical image exists), then/now text and a list of changes.
export default function ComparePanel({ place }) {
  const info = TIMELINE[place.slug]
  const meta = HISTORICAL_INFO[place.slug] || {}
  const url = meta.src || historicalUrl(place.slug)
  const [hasImage, setHasImage] = useState(null) // null = checking

  useEffect(() => {
    let on = true
    imageExists(url).then(ok => on && setHasImage(ok))
    return () => { on = false }
  }, [url])

  const changes = (info?.events || []).filter(e => e.type === 'transformation' || e.type === 'restoration').sort((a, b) => a.year - b.year)

  return (
    <div className="x-stack">
      {hasImage ? (
        <>
          <ImageCompare then={url} now={place.image} thenLabel={meta.year ? 'Then · ' + meta.year : 'Then'} nowLabel="Today" alt={place.name} />
          {(meta.caption || meta.credit) && <p className="x-small x-muted">{meta.caption} {meta.credit && <>Credit: {meta.credit}. </>}{meta.license && <>Licence: {meta.license}.</>}</p>}
        </>
      ) : (
        <div className="x-alert warn" role="status">
          <strong>{hasImage === null ? 'Checking for a historical image…' : 'Image slider needs a verified historical image.'}</strong>
          {hasImage === false && <> None is bundled for {place.name}, because every historical image must be real and correctly licensed. Add one at <code>public/historical/{place.slug}.jpg</code> (public-domain or properly licensed, for example from Wikimedia Commons) and describe it in <code>src/data/assets.js</code>. The text comparison below works without it.</>}
        </div>
      )}

      {info ? (
        <div className="x-grid two">
          <div className="x-card"><h3 className="x-h3">Then</h3><p className="x-prose" style={{ marginTop: '0.4rem' }}>{info.then}</p></div>
          <div className="x-card"><h3 className="x-h3">Today</h3><p className="x-prose" style={{ marginTop: '0.4rem' }}>{info.now}</p></div>
        </div>
      ) : <div className="x-empty">No then-and-now text has been written for this monument yet.</div>}

      <div>
        <h3 className="x-h3" style={{ marginBottom: '0.6rem' }}>Important changes and restorations</h3>
        {changes.length ? (
          <ul className="x-stack">
            {changes.map(e => (
              <li key={e.title} className="x-card">
                <span className="x-small" style={{ color: EVENT_TYPES[e.type].color }}>{EVENT_TYPES[e.type].label} · {e.label}{e.approx ? ' (approximate)' : ''}</span>
                <p className="x-h3" style={{ marginTop: '0.2rem' }}>{e.title}</p>
                <p className="x-muted">{e.text}</p>
              </li>
            ))}
          </ul>
        ) : <p className="x-muted">No major transformations or restorations are recorded here yet.</p>}
      </div>
    </div>
  )
}
