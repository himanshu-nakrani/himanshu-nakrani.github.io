import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { Window } from 'happy-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyDesignMode, applyTheme, getPreferredTheme } from '../theme'

const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8')
const colors = {
  classic: { light: '#f5f0e8', dark: '#0d0d0f' },
  instrument: { light: '#eee8dc', dark: '#12130f' },
}
let testWindow
let themeScript

function effectiveThemeColor(matchMedia) {
  const metas = [...document.querySelectorAll('meta[name="theme-color"]')]
  return metas.find((meta) => !meta.media || matchMedia(meta.media).matches)?.content
}

beforeEach(() => {
  testWindow = new Window()
  const { head } = new testWindow.DOMParser().parseFromString(html, 'text/html')
  themeScript = head.querySelector('script').textContent
  testWindow.document.head.append(...head.querySelectorAll('meta[name="theme-color"]'))
  vi.stubGlobal('document', testWindow.document)
})

afterEach(async () => {
  vi.unstubAllGlobals()
  await testWindow.happyDOM.close()
})

describe.each(['light', 'dark'])('theme-color with OS %s', (osTheme) => {
  const matchMedia = (query) => ({ matches: query === `(prefers-color-scheme: ${osTheme})` })

  it.each([
    ['classic', 'light'],
    ['classic', 'dark'],
    ['instrument', 'light'],
    ['instrument', 'dark'],
  ])('uses stored %s %s before the app mounts', (design, theme) => {
    const localStorage = { getItem: (key) => ({ theme, 'design-mode': design })[key] }
    runInNewContext(themeScript, { document, localStorage, window: { matchMedia, location: { pathname: '/projects' } } })

    expect(effectiveThemeColor(matchMedia)).toBe(colors[design][theme])
    expect(document.documentElement.dataset.design).toBe(design === 'instrument' ? design : undefined)
    expect(document.documentElement.dataset.theme).toBe(theme === 'dark' ? theme : undefined)
  })

  it.each([[null, 'dark'], ['light', 'light'], ['dark', 'dark']])(
    'keeps first paint and mounted Instrument Home in sync with saved theme %s',
    (saved, expected) => {
      const localStorage = { getItem: key => key === 'theme' ? saved : null }
      const window = { matchMedia, location: { pathname: '/' }, localStorage }
      vi.stubGlobal('window', window)
      runInNewContext(themeScript, { document, localStorage, window })
      expect(effectiveThemeColor(matchMedia)).toBe(colors.instrument[expected])
      expect(getPreferredTheme()).toBe(expected)
    },
  )

  it('defaults to Instrument and the OS theme if storage is unavailable', () => {
    const localStorage = { getItem: () => { throw new Error('Storage unavailable') } }
    runInNewContext(themeScript, { document, localStorage, window: { matchMedia, location: { pathname: '/projects' } } })

    expect(effectiveThemeColor(matchMedia)).toBe(colors.instrument[osTheme])
  })

  it.each(['classic', 'instrument'])('updates both ways when toggling theme in %s', (design) => {
    applyDesignMode(design)
    for (const theme of ['dark', 'light']) {
      applyTheme(theme)
      expect(effectiveThemeColor(matchMedia)).toBe(colors[design][theme])
    }
  })

  it.each(['dark', 'light'])('updates both ways when toggling design in %s', (theme) => {
    applyTheme(theme)
    for (const design of ['instrument', 'classic']) {
      applyDesignMode(design)
      expect(effectiveThemeColor(matchMedia)).toBe(colors[design][theme])
    }
  })
})
