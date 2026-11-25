import { useMemo, useState } from 'react'
import { PageHeader } from '../../components/Common'
import TimelineView from './TimelineView'
import { CIVILISATIONS, TIMELINE, formatYear } from '../../data/timeline'
import { usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'

const MIN = -2800
const MAX = 2100
const pct = y => ((y - MIN) / (MAX - MIN)) * 100

export default function TimelinePage() {
  usePageTitle('Historical timeline')
  const { places } = usePlaces()
  const [slug, setSlug] = useState('all')

  const events = useMemo(() => places.flatMap(p => (TIMELINE[p.slug]?.events || []).map(e => ({ ...e, slug: p.slug, placeName: p.name })))
    .filter(e => slug === 'all' || e.slug === slug), [places, slug])

  return (
    <>
      <PageHeader eyebrow="Learning and engagement" title="Interactive historical timeline" lead="Construction milestones, rulers, transformations and restorations across India, Egypt and Rome. Uncertain dates are marked." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <section className="x-card" aria-labelledby="civ">
          <h2 className="x-h3" id="civ">Civilisations and dynasties</h2>
          <div className="x-civ" role="img" aria-label="Chart of civilisations from 2800 BCE to 2100 CE">
            {CIVILISATIONS.map((c, i) => (
              <div key={c.id} className="x-civ-row">
                <span className="x-civ-bar" style={{ left: pct(c.start) + '%', width: pct(c.end) - pct(c.start) + '%', top: i * 30 }} title={`${c.label}: ${formatYear(c.start)} to ${formatYear(c.end)}${c.approx ? ' (approx.)' : ''}`}>{c.label}</span>
              </div>
            ))}
            <div className="x-civ-axis"><span>2800 BCE</span><span>1000 BCE</span><span>0</span><span>1000 CE</span><span>2100 CE</span></div>
          </div>
          <p className="x-small x-muted">Approximate spans. Bars show the period, not exact start and end days.</p>
        </section>

        <label className="x-field" style={{ maxWidth: '22rem' }}>
          <span>Show events for</span>
          <select className="x-select" value={slug} onChange={e => setSlug(e.target.value)}>
            <option value="all">All monuments</option>
            {places.filter(p => TIMELINE[p.slug]).map(p => <option key={p.slug} value={p.slug}>{p.name}</option>)}
          </select>
        </label>
        <TimelineView key={slug} events={events} />
        <p className="x-small x-muted">Dates are compiled from standard references (UNESCO listings and general histories). Where sources disagree the date is marked “uncertain”. Please verify against a cited source before using them in formal work.</p>
      </div>
    </>
  )
}
