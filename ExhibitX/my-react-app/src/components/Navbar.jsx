import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { APP_NAME } from '../config'

const LINKS = [
  { to: '/explore', label: 'Museum' },
  { to: '/features', label: 'Features' },
  { to: '/map', label: 'Map' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/passport', label: 'Passport' },
  { to: '/guide', label: 'AI Guide' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  // Close the mobile menu when the route changes (derived during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname)
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false) }

  return (
    <header className="x-nav">
      <div className="x-wrap x-nav-in">
        <Link to="/" className="x-brand" aria-label={APP_NAME + ' home'}>
          <span className="x-brand-mark" aria-hidden="true">🏛</span>
          <span>EXHIBIT<b>X</b></span>
        </Link>
        <button className="x-iconbtn x-burger" aria-label="Toggle menu" aria-expanded={open} aria-controls="x-menu" onClick={() => setOpen(o => !o)}>
          {open ? '✕' : '☰'}
        </button>
        <nav id="x-menu" className={'x-links' + (open ? ' open' : '')} aria-label="Main">
          <NavLink to="/dashboard">Dashboard</NavLink>
          {LINKS.map(l => <NavLink key={l.to} to={l.to}>{l.label}</NavLink>)}
          {/* The original cinematic gallery is a separate screen set: a normal link reloads the page so its styles stay isolated. */}
          <a href="/gallery">Classic gallery</a>
        </nav>
      </div>
    </header>
  )
}
