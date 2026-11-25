import { Link } from 'react-router-dom'
import { STATUS } from '../data/features'

// Page heading used at the top of every inner page.
export function PageHeader({ eyebrow, title, lead, children }) {
  return (
    <div className="x-pagehead">
      <div className="x-wrap">
        {eyebrow && <p className="x-eyebrow">{eyebrow}</p>}
        <h1 className="x-title" style={{ marginTop: '0.4rem' }}>{title}</h1>
        {lead && <p className="x-lead">{lead}</p>}
        {children}
      </div>
    </div>
  )
}

// Honest feature status: Available / Demo Mode / Requires API Configuration / ...
export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.available
  return <span className={'x-status ' + s.tone}>{s.label}</span>
}

export function Loading({ label = 'Loading…' }) {
  return <div className="x-center x-muted" role="status" style={{ padding: '3rem 0' }}><span className="x-spinner" aria-hidden="true" /> <span style={{ marginLeft: '0.6rem' }}>{label}</span></div>
}

// Monument card used on Home, Dashboard, Explore, related monuments, etc.
export function MonumentCard({ place, visited = false }) {
  return (
    <Link to={'/place/' + place.slug} className="x-mcard">
      <div className="x-mcard-img" style={{ backgroundImage: `url("${place.image}")` }} role="img" aria-label={place.name}>
        <span className="x-chip x-mcard-tag">{place.country || place.region}</span>
        {visited && <span className="x-status ok x-visited">Visited</span>}
      </div>
      <div className="x-mcard-body">
        <h3>{place.name}</h3>
        <p>{place.location}</p>
        <p className="x-small" style={{ color: 'var(--x-gold)' }}>{place.era}</p>
      </div>
    </Link>
  )
}

// Monument picker (select) used on pages that work on one monument at a time.
export function PlaceSelect({ places, value, onChange, label = 'Monument', withModelOnly = false }) {
  const list = withModelOnly ? places.filter(p => p.model) : places
  return (
    <label className="x-field" style={{ maxWidth: '22rem' }}>
      <span>{label}</span>
      <select className="x-select" value={value} onChange={e => onChange(e.target.value)}>
        {list.map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}
      </select>
    </label>
  )
}
