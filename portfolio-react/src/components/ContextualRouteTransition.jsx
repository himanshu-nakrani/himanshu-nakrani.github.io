import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router-dom'
import { useDisplayRoute } from '../lib/displayLocation'
import { restoreScrollPosition } from '../lib/restoreScrollPosition'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion'

const FADE_MS = 180
const FOCUSABLE = '[tabindex], a[href], area[href], button, input, select, textarea, iframe, summary, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"])'

function focusHashTarget(target) {
  const previous = document.activeElement
  const addedTabIndex = !target.matches(FOCUSABLE)
  if (addedTabIndex) target.tabIndex = -1
  target.focus({ preventScroll: true })

  return () => {
    if (document.activeElement === target) {
      if (previous !== target && previous?.isConnected) previous.focus?.({ preventScroll: true })
      if (document.activeElement === target) target.blur()
    }
    if (addedTabIndex && target.getAttribute('tabindex') === '-1') target.removeAttribute('tabindex')
  }
}

export default function ContextualRouteTransition() {
  const live = useLocation()
  const liveNavigationType = useNavigationType()
  const display = useDisplayRoute()
  const outlet = useOutlet()
  const reduceMotion = usePrefersReducedMotion()
  const { pathname, hash, key } = display?.location ?? live
  const navigationType = display?.navigationType ?? liveNavigationType
  const scrollPosition = display?.scrollPosition
  const finishRestoration = display?.finishRestoration
  const outletRef = useRef(outlet)
  const releaseHashFocus = useRef()
  const [view, setView] = useState(() => ({ pathname, node: outlet }))
  const [shown, setShown] = useState(true)

  outletRef.current = outlet

  useLayoutEffect(() => () => {
    releaseHashFocus.current?.()
    releaseHashFocus.current = undefined
  }, [])

  useLayoutEffect(() => {
    releaseHashFocus.current?.()
    releaseHashFocus.current = undefined
  }, [hash, key, pathname])

  useLayoutEffect(() => {
    if (view.pathname !== pathname) return
    if (scrollPosition) return restoreScrollPosition(scrollPosition, finishRestoration)
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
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
    if ((navigationType === 'PUSH' || navigationType === 'REPLACE') && !releaseHashFocus.current && typeof target.focus === 'function') {
      releaseHashFocus.current = focusHashTarget(target)
    }
  }, [finishRestoration, hash, key, navigationType, pathname, reduceMotion, scrollPosition, view.pathname])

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
    <div className={`context-route${shown ? '' : ' is-fading'}`}>
      {view.node}
    </div>
  )
}
