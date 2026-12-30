// @vitest-environment happy-dom

import { MotionGlobalConfig } from 'framer-motion'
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
  document.title = ''
  document.head.querySelectorAll('meta[name="robots"], link[rel="canonical"]').forEach((el) => el.remove())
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

async function navigate(path) {
  await act(async () => {
    window.history.pushState(null, '', path)
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
}

const robotsContent = () => document.querySelector('meta[name="robots"]')?.getAttribute('content')
const canonicalHref = () => document.querySelector('link[rel="canonical"]')?.getAttribute('href')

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

it.each([
  ['/scout-missing-page', 'Page not found', 'Page not found | Himanshu Nakrani'],
  ['/projects/scout-missing-page', "This project doesn't exist", 'Case study not found | Himanshu Nakrani'],
  ['/research/scout-missing-page', "This research page doesn't exist", 'Research page not found | Himanshu Nakrani'],
])('gives the not-found state for %s its own title, noindex and no canonical', async (path, heading, title) => {
  const main = await renderPath(path)

  await vi.waitFor(() => {
    expect(main?.querySelector('h1')?.textContent).toBe(heading)
  })
  expect(document.title).toBe(title)
  expect(robotsContent()).toBe('noindex')
  expect(canonicalHref()).toBeUndefined()
})

it('replaces the previous page title when navigating in-app to a 404 and restores indexing after', async () => {
  const main = await renderPath('/projects')
  await vi.waitFor(() => expect(document.title).toBe('Projects | Himanshu Nakrani'))
  expect(canonicalHref()).toBe('https://www.himanshunakrani.me/projects')

  await navigate('/scout-missing-page')
  await vi.waitFor(() => expect(main.querySelector('h1')?.textContent).toBe('Page not found'))
  expect(document.title).toBe('Page not found | Himanshu Nakrani')
  expect(robotsContent()).toBe('noindex')
  expect(canonicalHref()).toBeUndefined()

  await navigate('/projects')
  await vi.waitFor(() => expect(document.title).toBe('Projects | Himanshu Nakrani'))
  expect(robotsContent()).toBeUndefined()
  expect(canonicalHref()).toBe('https://www.himanshunakrani.me/projects')
})

it('clears the 404 title and noindex when leaving for the standalone one-pager', async () => {
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true

  try {
    const main = await renderPath('/scout-missing-page')
    await vi.waitFor(() => expect(main.querySelector('h1')?.textContent).toBe('Page not found'))
    expect(robotsContent()).toBe('noindex')

    await navigate('/minimal')
    await vi.waitFor(() => {
      expect(container.querySelector('#op-main-content')).not.toBeNull()
      expect(robotsContent()).toBeUndefined()
    })
    expect(document.title).toBe('Himanshu Nakrani - Senior AI Engineer')
    expect(container.querySelector('.hero__meta-right').textContent).toContain('Senior AI Engineer')
    expect(container.querySelector('.hero__stats .stat__value').textContent).toBe('3.5+')
    expect(canonicalHref()).toBe('https://www.himanshunakrani.me/minimal')
  } finally {
    MotionGlobalConfig.skipAnimations = skipAnimations
  }
})

it('shows the not-found page at the retired 3D nav demo URL', async () => {
  const main = await renderPath('/demo/3d-nav')

  expect(main?.querySelector('h1')?.textContent).toBe('Page not found')
  expect(main.querySelector('a[href="/"]')?.textContent).toBe('Back to Home')
})

it('keeps a single theme through Minimal and applies the first Home toggle', async () => {
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  localStorage.removeItem('theme')
  try {
    await renderPath('/')
    await vi.waitFor(() => expect(container.querySelector('.folio-home')).not.toBeNull())
    expect(document.documentElement.dataset.theme).toBe('dark')
    await navigate('/minimal')
    await vi.waitFor(() => expect(container.querySelector('#op-main-content')).not.toBeNull())
    expect(document.documentElement.dataset.theme).toBe('dark')
    await navigate('/')
    await vi.waitFor(() => expect(container.querySelector('.folio-home')).not.toBeNull())
    act(() => container.querySelector('.folio-menu button').click())
    const toggle = [...container.querySelectorAll('.folio-options button')].find(button => button.textContent === 'Light theme')
    act(() => toggle.click())
    expect(document.documentElement.dataset.theme).toBeUndefined()
    expect(localStorage.getItem('theme')).toBe('light')
  } finally {
    localStorage.removeItem('theme')
    MotionGlobalConfig.skipAnimations = skipAnimations
  }
})
