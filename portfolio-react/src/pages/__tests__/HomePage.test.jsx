// @vitest-environment happy-dom

import { MotionConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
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

    expect(container.querySelector('h1').textContent).toBe('Himanshu Nakrani.')
    expect(container.querySelector('#highlights h2').textContent).toBe('Aegis')
    expect(container.querySelector('#highlights a').href).toBe('https://github.com/himanshu-nakrani/aegis')
    expect(container.querySelector('#contact a[href^="mailto:"]')).not.toBeNull()
  } finally {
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
    const visibleText = link => link.textContent.replace('↗', '').trim()
    expect(workLinks.map(visibleText)).toEqual([
      'Résumé', 'Email', 'View Aegis on GitHub', 'All projects', 'Research',
    ])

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
