import { useState } from 'react'
import ModelViewer from '../../components/ModelViewer'
import { hotspotsFor } from '../../data/hotspots'

// 3D viewer + hotspot information panel. The same hotspots are also listed as buttons below the model,
// so keyboard and screen-reader users can read them without hunting for dots on the 3D view.
export default function HotspotViewer({ place, height = '62vh', showAR = true }) {
  const spots = hotspotsFor(place.slug)
  const [activeId, setActiveId] = useState(null)
  const active = spots.find(h => h.id === activeId)

  return (
    <div className="x-stack">
      <ModelViewer key={place.slug} place={place} hotspots={spots} activeId={activeId} onSelect={id => setActiveId(id === activeId ? null : id)} height={height} showAR={showAR}>
        {active && (
          <aside className="x-hs-panel" role="dialog" aria-label={active.label}>
            <div className="x-spread" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
              <h3 className="x-h3">{active.label}</h3>
              <button className="x-iconbtn" style={{ width: 36, height: 36 }} aria-label="Close information" onClick={() => setActiveId(null)}>✕</button>
            </div>
            <p style={{ marginTop: '0.4rem' }}>{active.text}</p>
          </aside>
        )}
      </ModelViewer>

      {spots.length ? (
        <div>
          <p className="x-small x-muted" style={{ marginBottom: '0.5rem' }}>Tap a gold dot on the model, or pick a point here:</p>
          <div className="x-row">
            {spots.map(h => (
              <button key={h.id} className={'x-chip' + (activeId === h.id ? ' on' : '')} aria-pressed={activeId === h.id} onClick={() => setActiveId(h.id === activeId ? null : h.id)}>{h.label}</button>
            ))}
          </div>
          {active && <p className="x-prose x-hs-text" style={{ marginTop: '0.8rem' }}><strong>{active.label}.</strong> {active.text}</p>}
        </div>
      ) : (
        <div className="x-alert info">No information hotspots are configured for {place.name} yet. Hotspots are measured per model: see <code>src/data/hotspots.js</code> and the README to add them.</div>
      )}
    </div>
  )
}
