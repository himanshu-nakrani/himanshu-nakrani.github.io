// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import ContextualRouteTransition from '../components/ContextualRouteTransition'
import ProjectsPage from './ProjectsPage'

vi.mock('framer-motion', async (importOriginal) => ({
  ...await importOriginal(),
  useInView: () => false,
  useReducedMotion: () => true,
}))

it('scrolls to the revealed Sourceful card on each named project visit', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
    return new DOMRect(0, this.id === 'project-sourceful' ? 500 : 0, 0, 0)
  })

  const path = '/projects#project-sourceful'
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Link to={path}>Return to Sourceful</Link>
          <Routes>
            <Route element={<ContextualRouteTransition />}>
              <Route path="/projects" element={<ProjectsPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      )
    })

    const card = container.querySelector('#project-sourceful')
    expect(card?.querySelector('h2').textContent).toBe('Sourceful')
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 416, behavior: 'smooth' })
    scrollTo.mockClear()

    await act(async () => container.querySelector('a').click())

    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 416, behavior: 'smooth' })
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
