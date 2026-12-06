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
  '/research',
  '/research/llama-3b-reasoning',
  '/skills',
  '/lab',
  '/profiles',
  '/minimal',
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
