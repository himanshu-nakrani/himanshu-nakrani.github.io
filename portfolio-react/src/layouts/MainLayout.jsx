import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

import AmbientAtmosphere from '../components/AmbientAtmosphere'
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
      <div className="app-shell">
        <AmbientAtmosphere enableAnimation />
        <CursorHalo />
        <ScrollProgressRail />
        {commandPaletteLoaded && (
          <Suspense fallback={null}>
            <CommandPalette toggleTheme={toggleTheme} initiallyOpen />
          </Suspense>
        )}
        <CmdKHint />
        <div className="app-shell-content">
          <Navbar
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

          <BackToTop />
        </div>
      </div>
    </>
  )
}
