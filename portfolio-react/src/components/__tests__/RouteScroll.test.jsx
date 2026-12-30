// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Link, MemoryRouter, Route, useNavigate } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import ContextualRouteTransition from '../ContextualRouteTransition'
import SmoothRoutes from '../SmoothRoutes'

vi.mock('../../lib/routePrefetch', () => ({ prefetchRoute: () => undefined }))
vi.mock('../../hooks/usePrefersReducedMotion', () => ({ default: () => true }))

function HistoryControls() {
  const navigate = useNavigate()
  return (
    <>
      <button onClick={() => navigate(-1)}>Back</button>
      <button onClick={() => navigate(1)}>Forward</button>
    </>
  )
}

it.each([
  { name: 'a static section', target: <article id="paper">Paper</article>, tabIndex: '-1' },
  { name: 'a native link', target: <a id="paper" href="/publication">Paper</a>, tabIndex: null },
  { name: 'an explicitly focusable section', target: <article id="paper" tabIndex={0}>Paper</article>, tabIndex: '0' },
])('focuses $name after scrolling to a hash target on another route', async ({ target, tabIndex }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const focus = vi.spyOn(HTMLElement.prototype, 'focus')
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <SmoothRoutes>
            <Route element={<ContextualRouteTransition />}>
              <Route path="/" element={<Link to="/research#paper">Read the paper</Link>} />
              <Route path="/research" element={target} />
            </Route>
          </SmoothRoutes>
        </MemoryRouter>
      )
    })
    scrollTo.mockClear()
    await act(async () => container.querySelector('a').click())

    const destination = container.querySelector('#paper')
    expect(document.activeElement).toBe(destination)
    expect(destination.getAttribute('tabindex')).toBe(tabIndex)
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: 'auto' })
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true })
    expect(scrollTo.mock.invocationCallOrder[0]).toBeLessThan(focus.mock.invocationCallOrder[0])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it.each([false, true])('releases hash focus on Back and only restores scroll on Forward (focus moved: %s)', async (moveFocus) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let scrollY = 160
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY)
  vi.spyOn(window, 'scrollTo').mockImplementation(({ top }) => { scrollY = top })
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => root.render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <HistoryControls />
        <SmoothRoutes>
          <Route element={<ContextualRouteTransition />}>
            <Route path="/" element={
              <>
                <Link id="contact-link" to="/#contact">Contact</Link>
                <footer id="contact"><a href="mailto:owner@example.com">Email</a></footer>
              </>
            } />
          </Route>
        </SmoothRoutes>
      </MemoryRouter>,
    ))
    const link = container.querySelector('#contact-link')
    const target = container.querySelector('#contact')
    const email = target.querySelector('a')
    const [back, forward] = container.querySelectorAll('button')
    vi.spyOn(target, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, 600 - scrollY))
    scrollY = 160
    link.focus()
    await act(async () => link.click())
    expect(target.getAttribute('tabindex')).toBe('-1')
    expect(document.activeElement).toBe(target)
    const hashScrollY = scrollY
    expect(hashScrollY).toBeGreaterThan(160)

    if (moveFocus) email.focus()
    const expectedFocus = moveFocus ? email : link
    await act(async () => back.click())
    expect(document.activeElement).toBe(expectedFocus)
    expect(target.hasAttribute('tabindex')).toBe(false)
    expect(scrollY).toBe(160)

    await act(async () => forward.click())
    expect(document.activeElement).toBe(expectedFocus)
    expect(target.hasAttribute('tabindex')).toBe(false)
    expect(scrollY).toBe(hashScrollY)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('restores the scroll position of each history entry on Back and Forward', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let scrollY = 0
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY)
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(({ top }) => {
    scrollY = top
  })
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/projects']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <HistoryControls />
          <SmoothRoutes>
            <Route element={<ContextualRouteTransition />}>
              <Route path="/projects" element={<Link to="/projects/sourceful">Deep dive</Link>} />
              <Route path="/projects/sourceful" element={<h1>Sourceful</h1>} />
            </Route>
          </SmoothRoutes>
        </MemoryRouter>
      )
    })

    scrollY = 750
    await act(async () => container.querySelector('a').click())
    expect(container.querySelector('h1')?.textContent).toBe('Sourceful')
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: 'auto' })

    scrollY = 420
    await act(async () => container.querySelectorAll('button')[0].click())
    expect(container.querySelector('a')?.textContent).toBe('Deep dive')
    expect(scrollY).toBe(750)

    await act(async () => container.querySelectorAll('button')[1].click())
    expect(container.querySelector('h1')?.textContent).toBe('Sourceful')
    expect(scrollY).toBe(420)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it.each([
  { outcome: 'finishes restoration when the destination grows', interrupt: null },
  { outcome: 'cancels restoration on user scroll input', interrupt: 'wheel' },
  { outcome: 'cancels restoration on another navigation', interrupt: 'navigation' },
])('$outcome', async ({ interrupt }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  let scrollY = 0
  let maxScrollY = 800
  const resizeCallbacks = new Set()
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback) { this.callback = callback }
    observe() { resizeCallbacks.add(this.callback) }
    disconnect() { resizeCallbacks.delete(this.callback) }
  })
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrollY)
  vi.spyOn(window, 'scrollTo').mockImplementation(({ top }) => {
    scrollY = Math.min(top, maxScrollY)
  })
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/projects']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <HistoryControls />
          <SmoothRoutes>
            <Route element={<ContextualRouteTransition />}>
              <Route path="/projects" element={<Link to="/projects/sourceful">Deep dive</Link>} />
              <Route path="/projects/sourceful" element={<h1>Sourceful</h1>} />
            </Route>
          </SmoothRoutes>
        </MemoryRouter>
      )
    })
    await act(async () => container.querySelector('a').click())
    scrollY = 800
    await act(async () => container.querySelectorAll('button')[0].click())

    maxScrollY = 500
    await act(async () => container.querySelectorAll('button')[1].click())
    expect(scrollY).toBe(500)
    if (interrupt === 'navigation') {
      await act(async () => container.querySelectorAll('button')[0].click())
    } else if (interrupt) {
      window.dispatchEvent(new Event(interrupt))
    }
    maxScrollY = 800
    for (const resize of resizeCallbacks) resize()
    expect(scrollY).toBe(interrupt === 'navigation' ? 0 : interrupt ? 500 : 800)
    expect(resizeCallbacks.size).toBe(0)
    if (interrupt === 'navigation') {
      await act(async () => container.querySelectorAll('button')[1].click())
      expect(scrollY).toBe(800)
    } else if (interrupt) {
      scrollY = 350
      await act(async () => container.querySelectorAll('button')[0].click())
      await act(async () => container.querySelectorAll('button')[1].click())
      expect(scrollY).toBe(350)
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
