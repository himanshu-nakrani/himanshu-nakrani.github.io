// @vitest-environment happy-dom

import { MotionGlobalConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import FolioHome from '../components/FolioHome'
import CapabilityRadar from '../components/CapabilityRadar'
import ProjectsPage from './ProjectsPage'

function render(element, path = '/') {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
  )
}

describe('project navigation', () => {
  it('links the Capability Radar WealthAI evidence to its Projects entry', () => {
    expect(render(<CapabilityRadar />)).toMatch(/href="\/projects#project-wealthai"[^>]*>WealthAI/)
  })

  it('includes Aegis when following All projects from Home', () => {
    const home = render(<FolioHome />)
    const path = home.match(/href="([^"]+)">All projects/)[1]
    expect(render(<ProjectsPage />, path)).toContain('id="project-aegis"')
  })

  it('reveals a named project outside the Production filter', () => {
    const projects = render(<ProjectsPage />, '/projects#project-sourceful')

    expect(projects).toContain('id="project-sourceful"')
    expect(projects).toContain('>Sourceful</h2>')
  })

  it.each([
    ['Agent Forge', 'agent-forge', 'Builder'],
    ['Alpha Copilot', 'alpha-copilot', 'Query'],
    ['Fund Prospectus RAG', 'fund-prospectus-rag', 'Documents'],
    ['Sourceful', 'sourceful', 'Ingest'],
  ])('shows the case-study link and diagram on the %s card', (title, slug, legend) => {
    const host = document.createElement('div')
    host.innerHTML = render(<ProjectsPage />, '/projects?filter=all')

    const card = host.querySelector(`#project-${slug}`)
    expect(card).not.toBeNull()
    expect(card.querySelector(`a[aria-label="Deep dive into ${title}"]`)?.getAttribute('href')).toBe(`/projects/${slug}`)
    expect(card.querySelector('.project-preview svg')).not.toBeNull()
    expect(card.querySelector('.project-preview__legend')?.textContent).toContain(legend)
  })

  it.each(['/projects', '/projects#project-unknown'])('defaults to Production for %s', (path) => {
    const projects = render(<ProjectsPage />, path)

    expect(projects).toContain('Showing 4 production systems')
    expect(projects).not.toContain('>Sourceful</h2>')
  })

  it('uses case-study metrics when the project record has none', () => {
    const host = document.createElement('div')
    host.innerHTML = render(<ProjectsPage />, '/projects')

    const metrics = host.querySelector('#project-agent-forge .project-card__metrics')
    expect(metrics.textContent).toContain('Trace Monitoring')
    expect(metrics.textContent).toContain('Deploy Cycle')
    expect(metrics.textContent).not.toContain('Production')
  })

  it('keeps the WealthAI details action alongside its diagram', () => {
    const host = document.createElement('div')
    host.innerHTML = render(<ProjectsPage />, '/projects')

    const card = host.querySelector('#project-wealthai')
    expect(card.querySelector('.project-preview__legend').textContent).toContain('Narrative')
    expect(card.querySelector('button[aria-label="View details for WealthAI"]')).not.toBeNull()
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
