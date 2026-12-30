// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import MainLayout from '../../layouts/MainLayout'
import SmoothRoutes from '../SmoothRoutes'

vi.mock('../../lib/routePrefetch', () => ({
  installLinkPrefetching: () => () => {},
  prefetchRoute: () => Promise.resolve(),
  warmPrimaryRoutes: () => () => {},
}))

let root
let host

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  document.documentElement.style.removeProperty('--navbar-height')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

it.each([
  { reduced: false, behavior: 'smooth' },
  { reduced: true, behavior: 'auto' },
  { reduced: true, behavior: 'auto', footer: true },
])('scrolls to Contact after one cross-page click (%j)', async ({ reduced, behavior, footer }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame'] })
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: reduced && query === '(prefers-reduced-motion: reduce)',
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  document.documentElement.style.setProperty('--navbar-height', '80px')
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)

  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/research']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <SmoothRoutes>
          <Route element={<MainLayout isDark />}>
            <Route path="/research" element={<h1>Research</h1>} />
            <Route path="/" element={
              <section id="contact" ref={(node) => {
                if (node) node.getBoundingClientRect = () => ({ top: 500 })
              }}>Contact card</section>
            } />
          </Route>
        </SmoothRoutes>
      </MemoryRouter>,
    )
  })
  scrollTo.mockClear()

  if (footer) {
    await act(async () => host.querySelector('.folio-footer a[href="/#contact"]').click())
  } else {
    await act(async () => host.querySelector('.folio-menu > button').click())
    await act(async () => host.querySelector('a[href="/#contact"]').click())
  }
  if (!reduced) {
    await act(async () => vi.advanceTimersByTimeAsync(64))
    expect(host.querySelector('.context-route.is-fading h1')?.textContent).toBe('Research')
    expect(scrollTo).not.toHaveBeenCalled()
  }
  await act(async () => vi.advanceTimersByTimeAsync(200))

  expect(host.querySelector('#contact')).not.toBeNull()
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 412, behavior })
})
