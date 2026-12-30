import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Search } from 'lucide-react'
import { navLinks } from '../lib/navLinks'

export default function FolioNav({ isDark, setIsDark }) {
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const trigger = useRef(null)
  const { pathname } = useLocation()
  const current = navLinks.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
  const moreIsCurrent = current && navLinks.indexOf(current) >= 4

  function closeMenu() {
    setOpen(false)
    trigger.current.focus({ preventScroll: true })
  }

  function openSearch() {
    document.dispatchEvent(new Event('open-command-palette'))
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
        <button type="button" className="folio-search desktop" aria-label="Search portfolio" aria-keyshortcuts="Control+K Meta+K" onClick={openSearch}>
          <Search size={15} aria-hidden="true" /><kbd aria-hidden="true">Ctrl K</kbd>
        </button>
        <div
          className="folio-menu"
          ref={menu}
          onBlur={event => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
          }}
        >
          <button type="button" ref={trigger} className={moreIsCurrent ? 'is-current' : undefined} aria-controls="mobile-nav-menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="desktop">More</span><span className="mobile">Menu</span>
            <span aria-hidden="true">{open ? '−' : '+'}</span>
          </button>
          {open && (
            <div className="folio-options" id="mobile-nav-menu">
              <p className="folio-menu-label">{current ? `Index / ${current.label}` : 'Index'}</p>
              {navLinks.map(({ label, to }, i) => (
                <NavLink key={to} to={to} className={i < 4 ? 'mobile' : undefined} onClick={closeMenu}>{label}</NavLink>
              ))}
              <Link to="/#contact" className="folio-menu-utility" onClick={closeMenu}>Contact</Link>
              <button type="button" onClick={() => {
                closeMenu()
                openSearch()
              }}>Search</button>
              <button type="button" onClick={() => setIsDark(!isDark)}>{isDark ? 'Light' : 'Dark'} theme</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
