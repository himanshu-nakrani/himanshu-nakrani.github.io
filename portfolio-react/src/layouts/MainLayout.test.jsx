// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionGlobalConfig } from 'framer-motion'
import { expect, it, vi } from 'vitest'
import App from '../App'
import { prefetchRoute } from '../lib/routePrefetch'

it.each([
  '/',
  '/experience',
  '/projects',
  '/projects/alpha-copilot',
  '/projects/sourceful',
  '/research',
  '/research/llama-3b-reasoning',
  '/skills',
  '/lab',
  '/profiles',
  '/minimal',
  '/missing-page',
])('renders one main landmark with a skip target on %s', async (path) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }))
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const originalPath = window.location.href

  try {
    window.history.replaceState(null, '', path)
    await prefetchRoute(path)
    await act(async () => root.render(<App />))

    expect(host.querySelector('h1')).not.toBeNull()
    if (path === '/minimal') {
      expect(host.querySelector('.folio')).toBeNull()
    } else {
      expect(host.querySelector('.folio .folio-nav')).not.toBeNull()
      expect(host.querySelector('.ambient-atmosphere')).toBeNull()
    }
    const landmarks = host.querySelectorAll('main, [role="main"]')
    expect(landmarks).toHaveLength(1)

    const href = host.querySelector('.skip-link')?.getAttribute('href')
    expect(href).toMatch(/^#.+/)
    const target = document.getElementById(href.slice(1))
    expect(landmarks[0].contains(target)).toBe(true)
    expect(target.tabIndex).toBe(-1)
  } finally {
    await act(async () => root.unmount())
    host.remove()
    window.history.replaceState(null, '', originalPath)
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.unstubAllGlobals()
  }
})

it('marks the current overflow route and restores menu focus on Escape', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const focus = vi.spyOn(HTMLButtonElement.prototype, 'focus')
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const originalPath = window.location.href

  try {
    window.history.replaceState(null, '', '/skills')
    await prefetchRoute('/skills')
    await act(async () => root.render(<App />))

    const menu = host.querySelector('.folio-menu > button')
    expect(menu.classList.contains('is-current')).toBe(true)
    await act(async () => menu.click())
    expect(menu.getAttribute('aria-expanded')).toBe('true')
    expect(host.querySelector('.folio-options [aria-current="page"]').textContent).toBe('Skills')
    const search = host.querySelector('.folio-options button')
    search.focus()
    await act(async () => search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(menu)
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: true })
    expect(window.location.pathname).toBe('/skills')
    expect(menu.classList.contains('is-current')).toBe(true)
  } finally {
    await act(async () => root.unmount())
    host.remove()
    window.history.replaceState(null, '', originalPath)
    focus.mockRestore()
    vi.unstubAllGlobals()
  }
})

it.each([
  { overlay: 'project dialog', path: '/projects', trigger: 'button[aria-label^="View details for"]', panel: '[aria-label$="project details"]', warmed: false, modifier: 'ctrlKey' },
  { overlay: 'project dialog', path: '/projects', trigger: 'button[aria-label^="View details for"]', panel: '[aria-label$="project details"]', warmed: true, modifier: 'metaKey' },
  { overlay: 'mobile menu', path: '/', trigger: '[aria-controls="mobile-nav-menu"]', panel: '#mobile-nav-menu', warmed: false, modifier: 'metaKey' },
  { overlay: 'mobile menu', path: '/', trigger: '[aria-controls="mobile-nav-menu"]', panel: '#mobile-nav-menu', warmed: true, modifier: 'ctrlKey' },
])('ignores the palette shortcut over the $overlay (palette already loaded: $warmed)', async ({ path, trigger, panel, warmed, modifier }) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }))
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    media: query,
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }))
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  const originalPath = window.location.href
  const palette = () => host.querySelector('[aria-label="Command palette"]')
  const press = async (key, modifiers = {}) => {
    const event = new KeyboardEvent('keydown', { key, cancelable: true, ...modifiers })
    await act(async () => document.dispatchEvent(event))
    await act(async () => vi.dynamicImportSettled())
    return event
  }

  try {
    window.history.replaceState(null, '', path)
    await prefetchRoute(path)
    await act(async () => root.render(<App />))

    if (warmed) {
      await press('k', { [modifier]: true })
      expect(palette()).not.toBeNull()
      await press('Escape')
      expect(palette()).toBeNull()
    }

    await act(async () => host.querySelector(trigger).click())
    expect(host.querySelector(panel)).not.toBeNull()
    const shortcut = await press('k', { [modifier]: true })
    expect(shortcut.defaultPrevented).toBe(true)
    expect(palette()).toBeNull()
    expect(host.querySelector(panel)).not.toBeNull()

    await press('Escape')
    expect(host.querySelector(panel)).toBeNull()
    await press('k', { [modifier]: true })
    expect(palette()).not.toBeNull()
    await press('k', { [modifier]: true })
    expect(palette()).toBeNull()
  } finally {
    await act(async () => root.unmount())
    host.remove()
    window.history.replaceState(null, '', originalPath)
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})
