import { Link } from 'react-router-dom'
import { MonumentCard } from '../components/Common'
import { usePlaces } from '../services/monuments'
import { FEATURES } from '../data/features'
import { usePageTitle } from '../hooks/usePageTitle'
import { APP_TAGLINE } from '../config'

const COUNTRY_CARDS = [
  { region: 'India', flag: '🇮🇳', blurb: 'Mughal marble, Delhi Sultanate towers and temples carved as chariots.', cover: 'taj-mahal' },
  { region: 'Egypt', flag: '🇪🇬', blurb: 'Pyramids, the Sphinx and temples cut into cliffs beside the Nile.', cover: 'great-pyramid' },
  { region: 'Rome', flag: '🇮🇹', blurb: 'Amphitheatres, domes and triumphal arches of imperial Rome.', cover: 'colosseum' },
]

export default function Home() {
  usePageTitle('')
  const { places } = usePlaces()
  const hero = places.find(p => p.slug === 'taj-mahal') || places[0]
  const featured = ['taj-mahal', 'colosseum', 'great-pyramid', 'konark-sun-temple'].map(s => places.find(p => p.slug === s)).filter(Boolean)
  const modelCount = places.filter(p => p.model).length

  return (
    <>
      <section className="x-hero" aria-labelledby="hero-title">
        {hero && <div className="x-hero-bg" style={{ backgroundImage: `url("${hero.image}")` }} aria-hidden="true" />}
        <div className="x-wrap x-hero-in">
          <span className="x-pill">✦ {APP_TAGLINE}</span>
          <h1 className="x-title" id="hero-title">Step inside history</h1>
          <p className="x-lead">Walk through the world’s great monuments in 3D and augmented reality. Ask an AI guide, follow a QR treasure hunt, listen in Hindi or English, and collect stamps in your heritage passport.</p>
          <div className="x-row">
            <Link className="x-btn primary" to="/explore">Explore Museum</Link>
            <Link className="x-btn" to="/ar">Explore AR</Link>
            <Link className="x-btn" to="/features">See all 20 features</Link>
          </div>
          <div className="x-stats">
            <div className="x-stat"><b>{places.length}</b><span>MONUMENTS</span></div>
            <div className="x-stat"><b>{modelCount}</b><span>3D MODELS</span></div>
            <div className="x-stat"><b>3</b><span>COUNTRIES</span></div>
            <div className="x-stat"><b>2</b><span>LANGUAGES</span></div>
          </div>
        </div>
      </section>

      <section className="x-section">
        <div className="x-wrap">
          <div className="x-section-head x-spread">
            <div><p className="x-eyebrow">Featured</p><h2 className="x-h2">Featured monuments</h2></div>
            <Link className="x-btn small" to="/explore">View all</Link>
          </div>
          <div className="x-grid">{featured.map(p => <MonumentCard key={p.slug} place={p} />)}</div>
        </div>
      </section>

      <hr className="x-rule" />

      <section className="x-section">
        <div className="x-wrap">
          <div className="x-section-head"><p className="x-eyebrow">Wings of the museum</p><h2 className="x-h2">Explore by country</h2></div>
          <div className="x-grid">
            {COUNTRY_CARDS.map(c => {
              const cover = places.find(p => p.slug === c.cover)
              const count = places.filter(p => p.region === c.region).length
              return (
                <Link key={c.region} to={'/explore?region=' + c.region} className="x-mcard">
                  <div className="x-mcard-img" style={{ backgroundImage: cover ? `url("${cover.image}")` : undefined }} role="img" aria-label={c.region + ' heritage'} />
                  <div className="x-mcard-body">
                    <h3>{c.flag} {c.region}</h3>
                    <p>{c.blurb}</p>
                    <p className="x-small" style={{ color: 'var(--x-gold)' }}>{count} monuments</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <hr className="x-rule" />

      <section className="x-section">
        <div className="x-wrap">
          <div className="x-section-head x-spread">
            <div><p className="x-eyebrow">ExhibitX Professional Edition</p><h2 className="x-h2">20 ways to explore</h2></div>
            <Link className="x-btn small" to="/features">Open the feature hub</Link>
          </div>
          <div className="x-grid">
            {FEATURES.map(f => (
              <Link key={f.id} to={f.to} className="x-card x-card-link">
                <div className="x-row" style={{ flexWrap: 'nowrap' }}>
                  <span style={{ fontSize: '1.6rem' }} aria-hidden="true">{f.icon}</span>
                  <div><h3 className="x-h3">{f.title}</h3><p className="x-small x-muted">{f.blurb}</p></div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="x-section">
        <div className="x-wrap">
          <div className="x-card gold x-spread" style={{ padding: '1.6rem' }}>
            <div>
              <h2 className="x-h2">Scan. Discover. Collect.</h2>
              <p className="x-muted" style={{ marginTop: '0.4rem', maxWidth: '40rem' }}>Every monument has its own QR code that opens this museum on the same website you are visiting now. Print the codes, place them next to exhibits and let visitors scan to explore.</p>
            </div>
            <div className="x-row">
              <Link className="x-btn primary" to="/scan">Scan a QR code</Link>
              <Link className="x-btn" to="/qr">Print QR codes</Link>
              <a className="x-btn" href="/intro">Cinematic intro</a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
