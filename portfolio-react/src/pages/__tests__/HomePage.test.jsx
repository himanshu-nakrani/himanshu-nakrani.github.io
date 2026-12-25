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

const heroCopy = {
  classic: {
    kicker: 'Generative AI Engineer · State Street',
    statement: 'I build LLM systems.',
    intro: 'Production AI engineer at State Street Corporation',
  },
  instrument: {
    kicker: 'Production AI Systems · State Street',
    statement: 'I build AI systems that can be inspected.',
    intro: 'Production LLM workflows, reasoning models, retrieval tools, and evaluation loops for real-world financial-data systems.',
  },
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

    const kicker = container.querySelector('.hero-kicker')
    const statement = container.querySelector('.hero-statement')
    const intro = container.querySelector('.hero-intro')
    const route = container.querySelector('.context-route')
    expect(kicker.textContent).toBe(heroCopy[initialMode].kicker)
    expect(statement.textContent).toBe(heroCopy[initialMode].statement)
    expect(intro.textContent.replace(/\s+/g, ' ')).toContain(heroCopy[initialMode].intro)

    act(() => container.querySelector(`button[aria-label="${label}"]`).click())

    expect(container.querySelector('.hero-kicker')).toBe(kicker)
    expect(container.querySelector('.hero-intro')).toBe(intro)
    expect(container.querySelector('.context-route')).toBe(route)
    expect(kicker.textContent).toBe(heroCopy[nextMode].kicker)
    expect(statement.textContent).toBe(heroCopy[nextMode].statement)
    expect(intro.textContent.replace(/\s+/g, ' ')).toContain(heroCopy[nextMode].intro)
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

    const workLinks = [...container.querySelectorAll('a.hero-scroll-cue, a.home-bento__link')]
    expect(workLinks.map(link => link.textContent.trim())).toEqual([
      'Selected work', 'Read case study', 'View project', 'View project',
      'Research deep dive', 'Full experience', 'Start a conversation',
    ])

    const mismatches = workLinks.flatMap(link => {
      const text = link.textContent.trim()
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
