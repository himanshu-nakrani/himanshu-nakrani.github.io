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
