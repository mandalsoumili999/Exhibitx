import { Link } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE, DEVELOPER, REPO_URL } from '../config'

export default function Footer() {
  return (
    <footer className="x-footer">
      <div className="x-wrap">
        <div className="x-footer-grid">
          <div>
            <div className="x-brand" style={{ marginBottom: '0.6rem' }}><span className="x-brand-mark" aria-hidden="true">🏛</span><span>EXHIBIT<b>X</b></span></div>
            <p className="x-small x-muted">{APP_TAGLINE}. Explore monuments from India, Egypt and Rome in 3D and augmented reality, in English and Hindi.</p>
          </div>
          <nav aria-label="Explore">
            <h4>Explore</h4>
            <ul>
              <li><Link to="/explore">Monuments</Link></li>
              <li><Link to="/map">Heritage map</Link></li>
              <li><Link to="/timeline">Timeline</Link></li>
              <li><Link to="/tours">360° tours</Link></li>
              <li><a href="/gallery">Classic gallery</a></li>
            </ul>
          </nav>
          <nav aria-label="Learn and play">
            <h4>Learn and play</h4>
            <ul>
              <li><Link to="/quiz">Quiz</Link></li>
              <li><Link to="/hunt">Treasure hunt</Link></li>
              <li><Link to="/passport">Passport</Link></li>
              <li><Link to="/guide">AI guide</Link></li>
              <li><Link to="/personalities">Historical personalities</Link></li>
            </ul>
          </nav>
          <nav aria-label="Project">
            <h4>Project</h4>
            <ul>
              <li><Link to="/features">All 20 features</Link></li>
              <li><Link to="/preservation">Preservation</Link></li>
              <li><Link to="/accessibility">Accessibility</Link></li>
              <li><Link to="/qr">Print QR codes</Link></li>
              <li><Link to="/admin">Admin</Link></li>
              {REPO_URL && <li><a href={REPO_URL} target="_blank" rel="noopener noreferrer">Source code</a></li>}
            </ul>
          </nav>
        </div>
        <p className="x-copy">
          © 2026 {DEVELOPER} · {APP_NAME}. Built on the open-source ExhibitX AR museum project (Apache License 2.0, see NOTICE).
          Historical text is educational and compiled from public references; {APP_NAME} is not affiliated with UNESCO or any heritage authority.
        </p>
      </div>
    </footer>
  )
}
