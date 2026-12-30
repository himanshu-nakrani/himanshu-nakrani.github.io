import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { navLinks } from '../lib/navLinks'

export default function FolioNav({ isDark, setIsDark, setDesignMode }) {
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const trigger = useRef(null)

  function closeMenu() {
    setOpen(false)
    trigger.current.focus()
  }

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!menu.current?.contains(event.target)) setOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') closeMenu()
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <nav aria-label="Main navigation" className="folio-nav">
      <NavLink to="/" end className="folio-label" aria-label="System Notes home">
        <svg width="32" height="26" viewBox="0 0 32 26" aria-hidden="true">
          {[0, 4, 8, 12].map(y => (
            <path key={y} d={`M0 ${y + 13} C14 ${y + 13} 18 ${y + 1} 32 ${y + 1}`} stroke="currentColor" strokeWidth="2" fill="none" />
          ))}
        </svg>
        System Notes
      </NavLink>
      <div className="folio-links">
        {navLinks.slice(0, 4).map(({ label, to }) => <NavLink key={to} to={to}>{label}</NavLink>)}
        <div
          className="folio-menu"
          ref={menu}
          onBlur={event => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
          }}
        >
          <button type="button" ref={trigger} aria-controls="mobile-nav-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="desktop">More</span><span className="mobile">Menu</span>
            <span aria-hidden="true">{open ? '−' : '+'}</span>
          </button>
          {open && (
            <div className="folio-options" id="mobile-nav-menu">
              {navLinks.map(({ label, to }, i) => (
                <NavLink key={to} to={to} className={i < 4 ? 'mobile' : undefined} onClick={closeMenu}>{label}</NavLink>
              ))}
              <Link to="/#contact" onClick={closeMenu}>Contact</Link>
              <button type="button" onClick={() => {
                closeMenu()
                document.dispatchEvent(new Event('open-command-palette'))
              }}>Search</button>
              <button type="button" onClick={() => setIsDark(!isDark)}>{isDark ? 'Light' : 'Dark'} theme</button>
              <button type="button" aria-label="Switch to classic design" onClick={() => setDesignMode('classic')}>Classic design</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
