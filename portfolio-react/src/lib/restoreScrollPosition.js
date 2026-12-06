const interruptEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown']

export function restoreScrollPosition(position) {
  const restore = () => {
    window.scrollTo({ ...position, behavior: 'instant' })
    return window.scrollY === position.top && window.scrollX === position.left
  }

  if (restore() || typeof ResizeObserver === 'undefined') return undefined

  let active = true
  const observer = new ResizeObserver(() => {
    if (active && restore()) stop()
  })
  const stop = () => {
    active = false
    observer.disconnect()
    for (const event of interruptEvents) window.removeEventListener(event, stop, true)
  }

  observer.observe(document.documentElement)
  observer.observe(document.body)
  for (const event of interruptEvents) {
    window.addEventListener(event, stop, { capture: true, passive: true })
  }

  return stop
}
