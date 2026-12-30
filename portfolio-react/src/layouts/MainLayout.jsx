import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import FolioNav from '../components/FolioNav'
import '../styles/folio.css'
import SkipLink from '../components/SkipLink'
import BackToTop from '../components/BackToTop'
import ContextualRouteTransition from '../components/ContextualRouteTransition'
import RouteLoadingBar from '../components/RouteLoadingBar'
import { shouldHandleCommandPaletteShortcut } from '../lib/commandPaletteShortcut'
import { installLinkPrefetching, warmPrimaryRoutes } from '../lib/routePrefetch'

const CommandPalette = lazy(() => import('../components/CommandPalette'))


export default function MainLayout({ isDark, setIsDark }) {
  const location = useLocation()

  const [commandPaletteLoaded, setCommandPaletteLoaded] = useState(false)
  const toggleTheme = useCallback(() => setIsDark(!isDark), [isDark, setIsDark])

  useEffect(() => {
    if (commandPaletteLoaded) return undefined
    const loadCommandPalette = (event) => {
      if (event.type === 'keydown' && !shouldHandleCommandPaletteShortcut(event)) return
      setCommandPaletteLoaded(true)
    }

    document.addEventListener('open-command-palette', loadCommandPalette)
    document.addEventListener('keydown', loadCommandPalette)
    return () => {
      document.removeEventListener('open-command-palette', loadCommandPalette)
      document.removeEventListener('keydown', loadCommandPalette)
    }
  }, [commandPaletteLoaded])

  useEffect(() => installLinkPrefetching(document), [])

  useEffect(() => warmPrimaryRoutes(location.pathname), [location.pathname])

  return (
    <>
      <SkipLink targetId="main-content" />
      <div className="app-shell folio">
        {commandPaletteLoaded && (
          <Suspense fallback={null}>
            <CommandPalette toggleTheme={toggleTheme} initiallyOpen />
          </Suspense>
        )}
        <div className="app-shell-content">
          <FolioNav isDark={isDark} setIsDark={setIsDark} />

          <main id="main-content" tabIndex={-1} style={{ outline: 'none' }}>
            <Suspense fallback={<RouteLoadingBar />}>
              <ContextualRouteTransition />
            </Suspense>
          </main>

          {location.pathname !== '/' && (
            <>
              <footer className="folio-footer">
                <span className="folio-label">System Notes / Himanshu Nakrani</span>
                <div>
                  <Link to="/">Home</Link>
                  <Link to="/#contact">Contact</Link>
                </div>
              </footer>
              <BackToTop />
            </>
          )}
        </div>
      </div>
    </>
  )
}
