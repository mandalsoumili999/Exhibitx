import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EVENT_TYPES } from '../../data/timeline'

// Vertical timeline with: type filters, a year scrubber, previous / next buttons and expandable details.
// events: [{ year, label, type, approx, title, text, slug?, placeName? }]  (year < 0 means BCE)
export default function TimelineView({ events }) {
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState(null) // index in `list` that is expanded
  const refs = useRef({})

  const list = useMemo(
    () => [...events].filter(e => filter === 'all' || e.type === filter).sort((a, b) => a.year - b.year),
    [events, filter]
  )
  const types = [...new Set(events.map(e => e.type))]

  const goTo = i => {
    const idx = Math.max(0, Math.min(list.length - 1, i))
    setOpen(idx)
    refs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  // The scrubber moves through events in order (events are not evenly spaced in time, so we use the event index).
  const current = open ?? 0

  if (!events.length) return <div className="x-empty">No timeline events are recorded for this monument yet.</div>

  return (
    <div>
      <div className="x-row" role="group" aria-label="Filter events by type" style={{ marginBottom: '0.9rem' }}>
        <button className={'x-chip' + (filter === 'all' ? ' on' : '')} aria-pressed={filter === 'all'} onClick={() => { setFilter('all'); setOpen(null) }}>All events</button>
        {types.map(t => (
          <button key={t} className={'x-chip' + (filter === t ? ' on' : '')} aria-pressed={filter === t} onClick={() => { setFilter(t); setOpen(null) }}>
            <span className="x-dot" style={{ background: EVENT_TYPES[t]?.color }} aria-hidden="true" /> {EVENT_TYPES[t]?.label || t}
          </button>
        ))}
      </div>

      <div className="x-card x-scrub">
        <button className="x-iconbtn" aria-label="Previous event" onClick={() => goTo(current - 1)} disabled={current <= 0}>‹</button>
        <label className="x-field" style={{ flex: 1 }}>
          <span className="x-sr">Move through the timeline</span>
          <input type="range" min={0} max={Math.max(0, list.length - 1)} value={Math.min(current, Math.max(0, list.length - 1))} onChange={e => goTo(Number(e.target.value))} aria-valuetext={list[current]?.label} />
          <span className="x-small x-muted">{list[current]?.label} · event {current + 1} of {list.length}</span>
        </label>
        <button className="x-iconbtn" aria-label="Next event" onClick={() => goTo(current + 1)} disabled={current >= list.length - 1}>›</button>
      </div>

      <ol className="x-tl" aria-label="Timeline">
        {list.map((e, i) => {
          const isOpen = open === i
          return (
            <li key={e.slug + e.year + e.title} ref={el => { refs.current[i] = el }} className={'x-tl-item' + (isOpen ? ' open' : '')}>
              <span className="x-tl-dot" style={{ background: EVENT_TYPES[e.type]?.color }} aria-hidden="true" />
              <button className="x-tl-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                <span className="x-tl-year">{e.label}</span>
                <span className="x-tl-title">{e.title}</span>
                <span className="x-tl-type" style={{ color: EVENT_TYPES[e.type]?.color }}>{EVENT_TYPES[e.type]?.label}</span>
                {e.approx && <span className="x-chip" title="Sources give approximate or differing dates">Uncertain date</span>}
              </button>
              {isOpen && (
                <div className="x-tl-body">
                  <p className="x-prose">{e.text}</p>
                  {e.slug && <Link className="x-btn small" to={'/place/' + e.slug}>Open {e.placeName}</Link>}
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
