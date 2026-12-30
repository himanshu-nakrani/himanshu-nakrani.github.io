// @vitest-environment happy-dom

import { MotionGlobalConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import FolioHome from '../components/FolioHome'
import CapabilityRadar from '../components/CapabilityRadar'
import HomeBentoDashboard from '../components/HomeBentoDashboard'
import ProjectsPage from './ProjectsPage'

function render(element, path = '/') {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
  )
}

describe('project navigation', () => {
  it('links the Home project cards to their entries in Projects', () => {
    const home = render(<HomeBentoDashboard />)

    expect(home).toMatch(/href="\/projects#project-sourceful"[^>]*>View project/)
    expect(home).toMatch(/href="\/projects#project-alpha-copilot"[^>]*>View project/)
  })

  it('links the Capability Radar WealthAI evidence to its Projects entry', () => {
    expect(render(<CapabilityRadar />)).toMatch(/href="\/projects#project-wealthai"[^>]*>WealthAI/)
  })

  it('includes Aegis when following All projects from Instrument Home', () => {
    const home = render(<FolioHome />)
    const path = home.match(/href="([^"]+)">All projects/)[1]
    expect(render(<ProjectsPage />, path)).toContain('id="project-aegis"')
  })

  it('reveals a named project outside the Production filter', () => {
    const projects = render(<ProjectsPage />, '/projects#project-sourceful')

    expect(projects).toContain('id="project-sourceful"')
    expect(projects).toContain('>Sourceful</h2>')
  })

  it.each(['/projects', '/projects#project-unknown'])('defaults to Production for %s', (path) => {
    const projects = render(<ProjectsPage />, path)

    expect(projects).toContain('Showing 4 production systems')
    expect(projects).not.toContain('>Sourceful</h2>')
  })
})

it('lets the status wrap a pasted unbroken query without shortening it', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    await act(async () => root.render(
      <MemoryRouter initialEntries={['/projects']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ProjectsPage />
      </MemoryRouter>,
    ))

    const status = host.querySelector('[role="status"]')
    expect(status.textContent).toBe('Showing 4 production systems')

    const input = host.querySelector('input[type="search"]')
    const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
    for (const [query, count] of [['WealthAI', 1], ['x'.repeat(100), 0]]) {
      await act(async () => {
        set.call(input, query)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      expect(status.textContent).toBe(`${count} result${count === 1 ? '' : 's'} for “${query}”`)
    }

    expect(getComputedStyle(status).overflowWrap).toBe('anywhere')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.unstubAllGlobals()
  }
})
