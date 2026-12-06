// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'

let container
let root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

async function renderPath(path) {
  window.history.replaceState(null, '', path)
  await act(async () => root.render(<App />))
  return container.querySelector('main')
}

it('shows the site shell and recovery links for an unknown URL', async () => {
  const main = await renderPath('/scout-missing-page')

  expect(main?.querySelector('h1')?.textContent).toBe('Page not found')
  expect(container.querySelector('nav[aria-label="Main navigation"]')).not.toBeNull()
  expect(main.querySelector('a[href="/"]')?.textContent).toBe('Back to Home')
  expect(main.querySelector('a[href="/projects"]')?.textContent).toBe('Browse Projects')
})

it.each([
  ['/projects/scout-missing-page', "This project doesn't exist", '/projects'],
  ['/research/scout-missing-page', "This research page doesn't exist", '/research'],
])('keeps the deep-dive fallback for %s', async (path, heading, backLink) => {
  const main = await renderPath(path)

  await vi.waitFor(() => {
    expect(main?.querySelector('h1')?.textContent).toBe(heading)
  })
  expect(main.querySelector(`a[href="${backLink}"]`)).not.toBeNull()
})
