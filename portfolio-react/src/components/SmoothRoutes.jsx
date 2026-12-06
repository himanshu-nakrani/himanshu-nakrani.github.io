import { useEffect, useRef, useState } from 'react'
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

export default function SmoothRoutes({ children }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef(new Map())
  const [display, setDisplay] = useState(() => ({ location, scrollPosition: undefined }))
  const displayLocation = display.location
  const [waiting, setWaiting] = useState(false)

  useEffect(() => {
    const showLocation = () => {
      positions.current.set(displayLocation.key, { top: window.scrollY, left: window.scrollX })
      setDisplay({
        location,
        scrollPosition: navigationType === 'POP' ? positions.current.get(location.key) : undefined,
      })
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
    <DisplayLocationContext.Provider value={display}>
      {waiting ? <RouteLoadingBar /> : null}
      <div key={shellKey(displayLocation.pathname)} className="shell-route shell-route--enter">
        <Routes location={displayLocation}>{children}</Routes>
      </div>
    </DisplayLocationContext.Provider>
  )
}
