import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Routes, useLocation, useNavigationType } from 'react-router-dom'
import { DisplayLocationContext } from '../lib/displayLocation'
import { prefetchRoute } from '../lib/routePrefetch'
import RouteLoadingBar from './RouteLoadingBar'

function shellKey(pathname) {
  if (pathname === '/minimal' || pathname === '/styleguide' || pathname.startsWith('/demo/')) {
    return pathname
  }
  return 'site'
}

function scrollKey({ key, pathname, search, hash }) {
  return key === 'default' ? pathname + search + hash : key
}

export default function SmoothRoutes({ children }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef(new Map())
  const pendingRestoration = useRef()
  const [display, setDisplay] = useState(() => ({ location, navigationType, scrollPosition: undefined }))
  const displayLocation = display.location
  const [waiting, setWaiting] = useState(false)
  const finishRestoration = useCallback((position) => {
    if (pendingRestoration.current === position) pendingRestoration.current = undefined
  }, [])
  const displayContext = useMemo(() => ({ ...display, finishRestoration }), [display, finishRestoration])

  useLayoutEffect(() => {
    if (!('scrollRestoration' in window.history)) return undefined
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = previous
    }
  }, [])

  useEffect(() => {
    const showLocation = () => {
      if (!pendingRestoration.current) {
        positions.current.set(scrollKey(displayLocation), { top: window.scrollY, left: window.scrollX })
      }
      const scrollPosition = navigationType === 'POP' ? positions.current.get(scrollKey(location)) : undefined
      pendingRestoration.current = scrollPosition
      setDisplay({ location, navigationType, scrollPosition })
    }

    const samePage = location.pathname === displayLocation.pathname
    if (samePage) {
      if (
        location.key !== displayLocation.key
        || location.hash !== displayLocation.hash
        || location.search !== displayLocation.search
      ) {
        showLocation()
      }
      return undefined
    }

    let cancelled = false
    setWaiting(true)
    Promise.resolve(prefetchRoute(location.pathname))
      .catch(() => {})
      .then(() => {
        if (cancelled) return
        setWaiting(false)
        showLocation()
      })

    return () => {
      cancelled = true
    }
  }, [displayLocation, location, navigationType])

  return (
    <DisplayLocationContext.Provider value={displayContext}>
      {waiting ? <RouteLoadingBar /> : null}
      <div key={shellKey(displayLocation.pathname)} className="shell-route shell-route--enter">
        <Routes location={displayLocation}>{children}</Routes>
      </div>
    </DisplayLocationContext.Provider>
  )
}
