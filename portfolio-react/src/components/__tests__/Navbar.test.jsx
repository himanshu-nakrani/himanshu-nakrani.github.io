// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Navbar from '../Navbar'

vi.mock('../../lib/routePrefetch', () => ({
  prefetchRoute: () => Promise.resolve(),
}))

let root
let host

function createDesktopMediaQueryMock(initialMatches = false) {
  let matches = initialMatches
  const listeners = new Set()

  const mql = {
    media: '(min-width: 769px)',
    get matches() {
      return matches
    },
    addEventListener: vi.fn((event, handler) => {
      if (event === 'change') listeners.add(handler)
    }),
    removeEventListener: vi.fn((event, handler) => {
      if (event === 'change') listeners.delete(handler)
    }),
  }

  const setMatches = (next) => {
    matches = next
    const event = { matches: next, media: mql.media }
    listeners.forEach((handler) => handler(event))
  }

  return { mql, setMatches }
}

function mockMatchMedia(desktopMql) {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => {
    if (query === '(min-width: 769px)') return desktopMql
    return {
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }
  })
}

async function renderNavbar(initialEntries = ['/projects']) {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)

  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={initialEntries} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Navbar isDark={false} setIsDark={vi.fn()} designMode="classic" setDesignMode={vi.fn()} />
      </MemoryRouter>,
    )
  })
}

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  document.body.style.overflow = ''
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('uses overflow-safe centering for the scrollable navigation links', async () => {
  await renderNavbar(['/'])

  const list = host.querySelector('nav[aria-label="Main navigation"] ul')
  expect(list.firstElementChild.textContent).toBe('Projects')
  expect(getComputedStyle(list).overflowX).toBe('auto')
  expect(getComputedStyle(list).justifyContent).toBe('flex-start')
  expect(getComputedStyle(list.firstElementChild).marginInlineStart).toBe('auto')
  expect(getComputedStyle(list.lastElementChild).marginInlineEnd).toBe('auto')
})

describe.each(['/', '/#contact'])('Navbar Contact link at %s', (path) => {
  it('does not mark the desktop CTA as the current page', async () => {
    await renderNavbar([path])

    const contact = host.querySelector('.nav-desktop a[href="/#contact"]')
    expect(contact.getAttribute('aria-current')).toBeNull()
    expect(contact.classList.contains('active')).toBe(false)
  })

  it('does not mark the mobile CTA as the current page', async () => {
    const { mql } = createDesktopMediaQueryMock(false)
    mockMatchMedia(mql)
    await renderNavbar([path])
    await act(async () => host.querySelector('.nav-mobile-btn').click())

    const contact = host.querySelector('#mobile-nav-menu a[href="/#contact"]')
    expect(contact.getAttribute('aria-current')).toBeNull()
    expect(contact.classList.contains('active')).toBe(false)
  })
})

describe('Navbar mobile menu', () => {
  it('makes the open mobile menu vertically scrollable within a viewport max-height', async () => {
    const { mql } = createDesktopMediaQueryMock(false)
    mockMatchMedia(mql)
    await renderNavbar()

    const toggle = host.querySelector('.nav-mobile-btn')
    await act(async () => toggle.click())

    const menu = host.querySelector('.nav-mobile-menu')
    const list = host.querySelector('#mobile-nav-menu')
    expect(menu).not.toBeNull()
    expect(list).not.toBeNull()

    // Outer glass panel keeps overflow: hidden so backdrop-filter stays intact
    expect(menu.style.overflow).toBe('hidden')

    const style = window.getComputedStyle(list)
    expect(style.overflowY).toBe('auto')
    expect(style.overflowX).toBe('hidden')
    expect(style.maxHeight).not.toBe('none')
    expect(style.maxHeight).not.toBe('')
  })

  it('releases body scroll lock when closed or when the layout switches to desktop', async () => {
    const { mql, setMatches } = createDesktopMediaQueryMock(false)
    mockMatchMedia(mql)
    await renderNavbar()

    const toggle = host.querySelector('.nav-mobile-btn')
    await act(async () => toggle.click())
    expect(host.querySelector('#mobile-nav-menu')).not.toBeNull()
    expect(document.body.style.overflow).toBe('hidden')

    // Widening to desktop closes the menu and restores body overflow
    await act(async () => setMatches(true))
    expect(host.querySelector('#mobile-nav-menu')).toBeNull()
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(document.body.style.overflow).toBe('')

    // Narrowing back to mobile and toggling open/close releases the scroll lock
    await act(async () => setMatches(false))
    await act(async () => toggle.click())
    expect(document.body.style.overflow).toBe('hidden')

    await act(async () => toggle.click())
    expect(host.querySelector('#mobile-nav-menu')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })

  it('does not lock body scroll if already at desktop width when opened', async () => {
    const { mql } = createDesktopMediaQueryMock(true)
    mockMatchMedia(mql)
    await renderNavbar()

    const toggle = host.querySelector('.nav-mobile-btn')
    await act(async () => toggle.click())
    expect(host.querySelector('#mobile-nav-menu')).toBeNull()
    expect(document.body.style.overflow).toBe('')
  })
})
