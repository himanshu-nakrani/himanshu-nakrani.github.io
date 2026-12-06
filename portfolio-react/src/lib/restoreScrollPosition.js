const interruptEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown']

export function restoreScrollPosition(position, finishRestoration) {
  const restore = () => {
    window.scrollTo({ ...position, behavior: 'instant' })
    return window.scrollY === position.top && window.scrollX === position.left
  }

  if (restore() || typeof ResizeObserver === 'undefined') {
    finishRestoration(position)
    return undefined
  }

  let active = true
  const observer = new ResizeObserver(() => {
    if (active && restore()) finish()
  })
  const disconnect = () => {
    active = false
    observer.disconnect()
    for (const event of interruptEvents) window.removeEventListener(event, finish, true)
  }
  const finish = () => {
    disconnect()
    finishRestoration(position)
  }

  observer.observe(document.documentElement)
  observer.observe(document.body)
  for (const event of interruptEvents) {
    window.addEventListener(event, finish, { capture: true, passive: true })
  }

  return disconnect
}
