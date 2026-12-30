// @vitest-environment happy-dom

import { MotionConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import { experience } from '../../data/experience'
import HomePage from '../HomePage'

it('renders the Aegis feature and contact links on Home', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MotionConfig isStatic>
          <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <HomePage />
          </MemoryRouter>
        </MotionConfig>,
      )
    })

    expect(container.querySelector('h1').textContent).toBe('Himanshu Nakrani')
    expect(container.querySelector('#highlights h2').textContent).toBe('Aegis')
    expect(container.querySelector('.mast-demo').getAttribute('href')).toBe('/#highlights')
    expect(container.querySelector('#highlights a').href).toBe('https://github.com/himanshu-nakrani/aegis')
    expect(container.querySelector('#contact a[href^="mailto:"]')).not.toBeNull()
  } finally {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('renders Home with fewer than two experience entries', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  const removedEntries = experience.splice(1)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <HomePage />
        </MemoryRouter>,
      )
    })

    const section = container.querySelector('[aria-labelledby="home-experience-title"]')
    expect(section.querySelectorAll('.home-index-list > li')).toHaveLength(1)
    expect(section.querySelector('.home-index-list > li').textContent).toContain(experience[0].company)
  } finally {
    experience.push(...removedEntries)
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('includes the visible work link text in the Home link names', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MotionConfig isStatic>
          <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <HomePage />
          </MemoryRouter>
        </MotionConfig>,
      )
    })

    const workLinks = [...container.querySelectorAll('.folio-home a')]
    const visibleText = link => {
      const copy = link.cloneNode(true)
      copy.querySelectorAll('[aria-hidden="true"]').forEach(element => element.remove())
      return copy.textContent.trim()
    }
    expect(workLinks.map(visibleText)).toEqual([
      'Résumé', 'Email', 'GitHub', 'LinkedIn', 'Try the Aegis example', 'View Aegis on GitHub', 'All projects',
      'Read case study: Agent Forge',
      'Read case study: Alpha Copilot',
      'Read case study: Sourceful',
      'Read case study: TinyMathReason-1B',
      'Full experience', 'Research index',
      'GoT4SQL-DA: A Graph-of-Thoughts Framework for Scalable Text-to-SQL Data Augmentation',
      'GRAFT: Graph-of-Thoughts based Reasoning and Augmentation for Finetuning Text-to-SQL',
      'Email me', 'himanshunakrani0@gmail.com', 'Download résumé',
    ])
    expect(workLinks.slice(7, 15).map(link => link.getAttribute('href'))).toEqual([
      '/projects/agent-forge', '/projects/alpha-copilot', '/projects/sourceful', '/research/tinymathreason-1b',
      '/experience', '/research', '/research#paper-1', '/research#paper-2',
    ])
    expect(container.querySelector('#home-experience-title + a').closest('section').textContent).toContain('Technocolabs Software Inc.')
    expect(container.querySelector('.mast-role').textContent).toBe('Senior AI Engineer at State Street')
    expect([...container.querySelectorAll('.home-metric-strip strong')].map(node => node.textContent)).toEqual(['3.5+', '10+', '75%', '2'])
    expect([...container.querySelectorAll('.home-career-track li')].map(node => node.textContent)).toEqual([
      'Intern', 'Associate 2', 'Sr. Associate', 'Emerging Lead',
    ])
    const evaluate = container.querySelector('.home-forge-steps li:last-child button')
    await act(async () => evaluate.click())
    expect(evaluate.getAttribute('aria-pressed')).toBe('true')
    expect(container.querySelector('.home-forge [aria-live]').textContent).toContain('pass or fail')

    const mismatches = workLinks.flatMap(link => {
      const text = visibleText(link)
      const name = link.getAttribute('aria-labelledby')
        ?.split(/\s+/).map(id => document.getElementById(id)?.textContent.trim()).join(' ')
        || link.getAttribute('aria-label') || text
      return name.toLowerCase().includes(text.toLowerCase()) ? [] : [
        { href: link.getAttribute('href'), text, name },
      ]
    })

    expect(mismatches).toEqual([])
  } finally {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
