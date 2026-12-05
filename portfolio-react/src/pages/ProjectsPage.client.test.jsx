// @vitest-environment jsdom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import ProjectsPage from './ProjectsPage'

vi.mock('framer-motion', async (importOriginal) => ({
  ...await importOriginal(),
  useInView: () => false,
  useReducedMotion: () => true,
}))

it('scrolls the revealed Sourceful card into view on a named project visit', async () => {
  const scrollIntoView = vi.fn()
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })

  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/projects#project-sourceful']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ProjectsPage />
        </MemoryRouter>
      )
    })

    const card = container.querySelector('#project-sourceful')
    expect(card?.querySelector('h2').textContent).toBe('Sourceful')
    expect(scrollIntoView.mock.contexts).toEqual([card])
  } finally {
    await act(async () => root.unmount())
    container.remove()
    delete Element.prototype.scrollIntoView
    vi.unstubAllGlobals()
  }
})
