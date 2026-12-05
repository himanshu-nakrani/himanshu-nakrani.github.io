import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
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
