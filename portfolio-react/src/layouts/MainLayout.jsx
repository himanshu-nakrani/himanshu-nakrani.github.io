import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

import AmbientAtmosphere from '../components/AmbientAtmosphere'
import FolioNav from '../components/FolioNav'
import '../styles/folio.css'
import Navbar from '../components/Navbar'
import SkipLink from '../components/SkipLink'
import BackToTop from '../components/BackToTop'
import CursorHalo from '../components/CursorHalo'
import ScrollProgressRail from '../components/ScrollProgressRail'
import CmdKHint from '../components/CmdKHint'
import ContextualRouteTransition from '../components/ContextualRouteTransition'
import RouteLoadingBar from '../components/RouteLoadingBar'
import { shouldHandleCommandPaletteShortcut } from '../lib/commandPaletteShortcut'
import { DesignModeContext } from '../lib/designMode'
import { installLinkPrefetching, warmPrimaryRoutes } from '../lib/routePrefetch'

const CommandPalette = lazy(() => import('../components/CommandPalette'))


export default function MainLayout({ isDark, setIsDark, designMode, setDesignMode }) {
  const location = useLocation()
  const folio = designMode === 'instrument'
  const Navigation = folio ? FolioNav : Navbar
  const shellRef = useRef(null)
  const previousDesign = useRef(designMode)
  useLayoutEffect(() => {
    const changed = previousDesign.current !== designMode
    previousDesign.current = designMode
    if (!changed) return

    // Changing designs replaces the navigation, including the focused control.
    const selector = folio ? '.folio-menu > button' : '.design-mode-toggle'
    for (const control of shellRef.current.querySelectorAll(selector)) {
      control.focus({ preventScroll: true })
      if (document.activeElement === control) break
    }
  }, [designMode, folio])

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
      <div ref={shellRef} className={folio ? 'app-shell folio' : 'app-shell'}>
        {!folio && (
          <>
            <AmbientAtmosphere enableAnimation />
            <CursorHalo />
            <ScrollProgressRail />
            <CmdKHint />
          </>
        )}
        {commandPaletteLoaded && (
          <Suspense fallback={null}>
            <CommandPalette toggleTheme={toggleTheme} initiallyOpen />
          </Suspense>
        )}
        <div className="app-shell-content">
          <Navigation
            isDark={isDark}
            setIsDark={setIsDark}
            designMode={designMode}
            setDesignMode={setDesignMode}
          />

          <main id="main-content" tabIndex={-1} style={{ outline: 'none' }}>
            <Suspense fallback={<RouteLoadingBar />}>
              <DesignModeContext.Provider value={designMode}>
                <ContextualRouteTransition />
              </DesignModeContext.Provider>
            </Suspense>
          </main>

          {(!folio || location.pathname !== '/') && <BackToTop />}
        </div>
      </div>
    </>
  )
}
