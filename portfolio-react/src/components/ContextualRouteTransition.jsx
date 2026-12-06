import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { useDisplayRoute } from '../lib/displayLocation'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'

const FADE_MS = 180

const routeMeta = (pathname) => {
  if (pathname.startsWith('/projects/')) return 'architecture'
  if (pathname.startsWith('/research/')) return 'telemetry'
  if (pathname === '/experience') return 'trajectory'
  if (pathname === '/profiles') return 'signal'
  if (pathname === '/research') return 'experiment'
  if (pathname === '/projects') return 'systems'
  if (pathname === '/skills') return 'stack'
  if (pathname === '/lab') return 'prototype'
  return 'signal-field'
}

export default function ContextualRouteTransition() {
  const live = useLocation()
  const display = useDisplayRoute()
  const outlet = useOutlet()
  const reduceMotion = usePrefersReducedMotion()
  const { pathname, hash, key } = display?.location ?? live
  const scrollPosition = display?.scrollPosition
  const outletRef = useRef(outlet)
  const [view, setView] = useState(() => ({ pathname, node: outlet }))
  const [shown, setShown] = useState(true)

  outletRef.current = outlet

  useLayoutEffect(() => {
    if (!('scrollRestoration' in window.history)) return undefined
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = previous
    }
  }, [])

  useLayoutEffect(() => {
    if (view.pathname !== pathname) return
    if (scrollPosition || !hash) {
      window.scrollTo({ top: 0, left: 0, ...scrollPosition, behavior: 'auto' })
      return
    }

    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const navbarHeight = parseInt(
      getComputedStyle(document.documentElement).getPropertyValue('--navbar-height') || '76',
      10
    )
    const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight - 8
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [hash, key, pathname, reduceMotion, scrollPosition, view.pathname])

  useEffect(() => {
    if (pathname === view.pathname) return undefined
    if (reduceMotion) {
      setView({ pathname, node: outletRef.current })
      setShown(true)
      return undefined
    }

    setShown(false)
    const swap = window.setTimeout(() => {
      setView({ pathname, node: outletRef.current })
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setShown(true))
      })
    }, FADE_MS)

    return () => window.clearTimeout(swap)
  }, [pathname, reduceMotion, view.pathname])

  return (
    <div className={`context-route context-route--${routeMeta(view.pathname)}${shown ? '' : ' is-fading'}`}>
      <div className="context-route__accent" aria-hidden="true" key={view.pathname} />
      {view.node}
    </div>
  )
}
