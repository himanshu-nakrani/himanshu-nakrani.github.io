// @vitest-environment happy-dom

import { MotionConfig } from 'framer-motion'
import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import MainLayout from '../../layouts/MainLayout'
import { DesignModeContext } from '../../lib/designMode'
import HomePage from '../HomePage'

function Layout({ initialMode }) {
  const [designMode, setDesignMode] = useState(initialMode)

  return <MainLayout isDark={false} designMode={designMode} setDesignMode={setDesignMode} />
}

function expectHero(container, mode) {
  if (mode === 'instrument') {
    expect(container.querySelector('h1').textContent).toBe('Himanshu Nakrani.')
    expect(container.querySelector('#highlights h2').textContent).toBe('Aegis')
    expect(container.querySelector('#highlights a').href).toBe('https://github.com/himanshu-nakrani/aegis')
    expect(container.querySelector('#contact a[href^="mailto:"]')).not.toBeNull()
    expect(container.querySelector('.hero-statement')).toBeNull()
  } else {
    expect(container.querySelector('.hero-kicker').textContent).toBe('Generative AI Engineer · State Street')
    expect(container.querySelector('.hero-statement').textContent).toBe('I build LLM systems.')
    expect(container.querySelector('.hero-intro').textContent).toContain('Production AI engineer at State Street Corporation')
  }
}

it.each([
  ['classic', 'instrument', 'Switch to Living Research Instrument'],
  ['instrument', 'classic', 'Switch to classic design'],
])('updates the mounted Home hero from %s to %s', async (initialMode, nextMode, label) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MotionConfig isStatic>
          <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              <Route element={<Layout initialMode={initialMode} />}>
                <Route index element={<HomePage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </MotionConfig>,
      )
    })

    const route = container.querySelector('.context-route')
    expectHero(container, initialMode)
    if (initialMode === 'instrument') {
      act(() => container.querySelector('.folio-menu button').click())
    }
    act(() => container.querySelector(`button[aria-label="${label}"]`).click())

    expectHero(container, nextMode)
    const focusTarget = nextMode === 'instrument' ? '.folio-menu > button' : '.design-mode-toggle'
    expect(document.activeElement.matches(focusTarget)).toBe(true)
    expect(container.querySelector('.context-route')).toBe(route)
    expect(route.classList.contains('is-fading')).toBe(false)
  } finally {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it.each(['classic', 'instrument'])('includes the visible work link text in the %s Home link names', async (designMode) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MotionConfig isStatic>
          <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <DesignModeContext.Provider value={designMode}>
              <HomePage />
            </DesignModeContext.Provider>
          </MemoryRouter>
        </MotionConfig>,
      )
    })

    const workLinks = [...container.querySelectorAll('a.hero-scroll-cue, a.home-bento__link, .folio-home a')]
    const visibleText = link => link.textContent.replace('↗', '').trim()
    expect(workLinks.map(visibleText)).toEqual(designMode === 'instrument' ? [
      'Résumé', 'Email', 'View Aegis on GitHub', 'All projects', 'Research',
    ] : [
      'Selected work', 'Read case study', 'View project', 'View project',
      'Research deep dive', 'Full experience', 'Start a conversation',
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

it('links the Biz units stat to the selected work section on Home', async () => {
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

    const bizUnits = [...container.querySelectorAll('a')]
      .find(link => link.textContent.includes('Biz units'))
    const href = bizUnits?.getAttribute('href')
    expect(href).toMatch(/^#.+/)
    expect(document.getElementById(href.slice(1)))
      .toBe(container.querySelector('#home-bento-title')?.closest('section'))
  } finally {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
