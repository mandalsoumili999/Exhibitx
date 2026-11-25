import { Link, useNavigate, useParams } from 'react-router-dom'
import { PageHeader, PlaceSelect } from '../../components/Common'
import { AWARENESS, GENERAL_THREATS, SITE_THREATS, SOURCES } from '../../data/preservation'
import { EVENT_TYPES, TIMELINE } from '../../data/timeline'
import { usePlaces } from '../../services/monuments'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function PreservationPage() {
  usePageTitle('Heritage preservation')
  const { slug } = useParams()
  const navigate = useNavigate()
  const { places } = usePlaces()
  const place = places.find(p => p.slug === slug)
  const events = (TIMELINE[slug]?.events || []).filter(e => ['restoration', 'transformation', 'recognition'].includes(e.type)).sort((a, b) => a.year - b.year)

  return (
    <>
      <PageHeader eyebrow="Accessibility and preservation" title="Heritage preservation tracker" lead="Why monuments are at risk, what has been done to protect them, and how visitors can help." />
      <div className="x-wrap x-stack" style={{ paddingBottom: '2rem' }}>
        <div className="x-alert info" role="note">
          <strong>Educational information only.</strong> This page does not show live conservation data, and ExhibitX is not connected to or endorsed by any heritage authority. For current official status, see the sources at the bottom.
        </div>

        <section aria-labelledby="threats">
          <h2 className="x-h2" id="threats" style={{ marginBottom: '0.8rem' }}>Common preservation challenges</h2>
          <div className="x-grid">{GENERAL_THREATS.map(t => <div key={t.id} className="x-card"><h3 className="x-h3">{t.title}</h3><p className="x-small x-muted" style={{ marginTop: '0.3rem' }}>{t.text}</p></div>)}</div>
        </section>

        <section aria-labelledby="explore">
          <h2 className="x-h2" id="explore" style={{ marginBottom: '0.8rem' }}>Explore a monument</h2>
          <PlaceSelect places={[{ slug: '', name: 'Choose a monument…' }, ...places]} value={slug || ''} onChange={v => navigate(v ? '/preservation/' + v : '/preservation')} />
          {place ? (
            <div className="x-stack" style={{ marginTop: '1rem' }}>
              <div className="x-card gold">
                <div className="x-spread"><h3 className="x-h2">{place.name}</h3><Link className="x-btn small" to={'/place/' + place.slug}>Open monument</Link></div>
                <p className="x-muted" style={{ marginTop: '0.4rem' }}>{place.unesco ? `Listed by UNESCO as World Heritage (inscription year: ${place.unesco}).` : 'UNESCO listing not recorded for this site.'}</p>
              </div>
              <div className="x-grid two">
                <div className="x-card">
                  <h3 className="x-h3">Commonly cited challenges here</h3>
                  {(SITE_THREATS[place.slug] || []).length ? <ul className="x-stack" style={{ marginTop: '0.5rem' }}>{SITE_THREATS[place.slug].map(t => <li key={t} className="x-muted">• {t}</li>)}</ul> : <p className="x-muted" style={{ marginTop: '0.5rem' }}>No site-specific challenges have been written for this monument yet.</p>}
                </div>
                <div className="x-card">
                  <h3 className="x-h3">Conservation milestones</h3>
                  {events.length ? (
                    <ul className="x-stack" style={{ marginTop: '0.5rem' }}>{events.map(e => (
                      <li key={e.title}><span className="x-small" style={{ color: EVENT_TYPES[e.type].color }}>{e.label}{e.approx ? ' (approx.)' : ''} · {EVENT_TYPES[e.type].label}</span><br /><strong>{e.title}.</strong> <span className="x-muted">{e.text}</span></li>
                    ))}</ul>
                  ) : <p className="x-muted" style={{ marginTop: '0.5rem' }}>No verified milestones are recorded for this monument yet.</p>}
                </div>
              </div>
            </div>
          ) : <p className="x-muted" style={{ marginTop: '0.8rem' }}>Pick a monument to see its challenges and recorded restoration milestones.</p>}
        </section>

        <section className="x-card gold" aria-labelledby="help">
          <h2 className="x-h2" id="help">How visitors can help</h2>
          <ul className="x-stack" style={{ marginTop: '0.6rem' }}>{AWARENESS.map(a => <li key={a}>✔ {a}</li>)}</ul>
        </section>

        <section aria-labelledby="src">
          <h2 className="x-h3" id="src">Official sources</h2>
          <ul className="x-row" style={{ marginTop: '0.5rem' }}>{SOURCES.map(s => <li key={s.url}><a className="x-chip" href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a></li>)}</ul>
        </section>
      </div>
    </>
  )
}
