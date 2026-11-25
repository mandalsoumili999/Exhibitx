import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader, PlaceSelect, StatusBadge } from '../../components/Common'
import ExplodedViewer from './ExplodedViewer'
import { DISASSEMBLY, DISASSEMBLY_NEEDS } from '../../data/disassembly'
import { usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'

function Exploder({ place, config }) {
  const [explode, setExplode] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [resetKey, setResetKey] = useState(0)
  const raf = useRef(0)
  const current = useRef(0)

  // Smoothly animate the slider to a target (instant when reduced motion is on).
  const animateTo = target => {
    cancelAnimationFrame(raf.current)
    if (document.documentElement.dataset.motion === 'reduce') { current.current = target; setExplode(target); return }
    const from = current.current, t0 = performance.now(), dur = 1200
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
      const v = from + (target - from) * e
      current.current = v; setExplode(v)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const onSelect = useCallback(id => setSelectedId(id), [])
  const sel = config.parts.find(p => p.id === selectedId)

  return (
    <div className="x-stack">
      <div className="x-alert warn" role="note"><strong>How this works.</strong> {config.note} The scan is a single mesh, so the regions are cut from it by position. They approximate real architectural parts, and the cut edges are not exact.</div>
      <ExplodedViewer key={place.slug} place={place} parts={config.parts} explode={explode} selectedId={selectedId} onSelect={onSelect} resetKey={resetKey} />
      <div className="x-card x-row">
        <button className="x-btn primary" onClick={() => animateTo(explode > 0.5 ? 0 : 1)}>{explode > 0.5 ? 'Assemble' : 'Explode'}</button>
        <label className="x-field" style={{ flex: '1 1 14rem' }}><span>Explode amount: {Math.round(explode * 100)}%</span>
          <input type="range" min={0} max={1} step={0.01} value={explode} onChange={e => { cancelAnimationFrame(raf.current); current.current = Number(e.target.value); setExplode(current.current) }} /></label>
        <button className="x-btn" onClick={() => { animateTo(0); setSelectedId(null); setResetKey(k => k + 1) }}>Reset model</button>
      </div>
      <div className="x-grid two" style={{ alignItems: 'start' }}>
        <div className="x-card"><h2 className="x-h3">Parts</h2>
          <div className="x-row" style={{ marginTop: '0.6rem' }}>
            {config.parts.map(p => <button key={p.id} className={'x-chip' + (selectedId === p.id ? ' on' : '')} aria-pressed={selectedId === p.id} onClick={() => setSelectedId(selectedId === p.id ? null : p.id)}>{p.label}</button>)}
          </div>
        </div>
        <div className="x-card" aria-live="polite"><h2 className="x-h3">{sel ? sel.label : 'Select a part'}</h2>
          <p className="x-prose" style={{ marginTop: '0.4rem' }}>{sel ? sel.text : 'Click a part of the model, or choose one from the list, to read about its structural and architectural role.'}</p></div>
      </div>
    </div>
  )
}

export default function DisassemblyPage() {
  usePageTitle('Monument disassembly mode')
  const { slug } = useParams()
  const navigate = useNavigate()
  const { places } = usePlaces()
  const list = places.filter(p => p.model)
  const place = list.find(p => p.slug === slug) || list.find(p => DISASSEMBLY[p.slug]) || list[0]
  const config = place && DISASSEMBLY[place.slug]

  return (
    <>
      <PageHeader eyebrow="AR, VR and 3D" title="Monument disassembly mode" lead="Separate a monument into its main regions to see how it is put together." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        {place && <PlaceSelect places={list} value={place.slug} onChange={v => navigate('/disassembly/' + v)} />}
        {place && config && <Exploder key={place.slug} place={place} config={config} />}
        {place && !config && (
          <section className="x-card gold x-stack">
            <StatusBadge status="assets" />
            <h2 className="x-h2">{place.name} needs a specially prepared 3D model</h2>
            <p className="x-muted">This model is a single scanned mesh with no separate components, so a real disassembly is not possible and we do not fake one. To enable it, export the monument from a modelling tool with each component as its own named node:</p>
            <p className="x-alert info">{DISASSEMBLY_NEEDS[place.slug] || 'Separate nodes for each main architectural component.'}</p>
            <p className="x-small x-muted">Then add the part list to <code>src/data/disassembly.js</code> (README, “Disassembly mode”).</p>
          </section>
        )}
        <section className="x-card" aria-labelledby="matrix">
          <h2 className="x-h3" id="matrix">Which models support disassembly?</h2>
          <ul className="x-stack" style={{ marginTop: '0.6rem' }}>
            {places.map(p => (
              <li key={p.slug} className="x-spread"><Link to={'/disassembly/' + p.slug}>{p.name}</Link>{DISASSEMBLY[p.slug] ? <span className="x-status ok">Available (regions)</span> : <span className="x-status warn">Requires additional 3D assets</span>}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
