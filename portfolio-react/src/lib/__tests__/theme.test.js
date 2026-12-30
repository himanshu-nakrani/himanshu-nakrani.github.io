import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { Window } from 'happy-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyTheme, getPreferredTheme } from '../theme'

const html = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8')
const colors = { light: '#f7f1e5', dark: '#1b1c1e' }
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

  it.each(['light', 'dark'])('uses stored %s before the app mounts', (theme) => {
    const localStorage = { getItem: (key) => key === 'theme' ? theme : null }
    runInNewContext(themeScript, { document, localStorage, window: { matchMedia, location: { pathname: '/projects' } } })

    expect(effectiveThemeColor(matchMedia)).toBe(colors[theme])
    expect(document.documentElement.dataset.theme).toBe(theme === 'dark' ? theme : undefined)
  })

  it.each([[null, 'dark'], ['light', 'light'], ['dark', 'dark']])(
    'keeps first paint and mounted Home in sync with saved theme %s',
    (saved, expected) => {
      const localStorage = { getItem: key => key === 'theme' ? saved : null }
      const window = { matchMedia, location: { pathname: '/' }, localStorage }
      vi.stubGlobal('window', window)
      runInNewContext(themeScript, { document, localStorage, window })
      expect(effectiveThemeColor(matchMedia)).toBe(colors[expected])
      expect(getPreferredTheme()).toBe(expected)
    },
  )

  it('defaults to the OS theme if storage is unavailable', () => {
    const localStorage = { getItem: () => { throw new Error('Storage unavailable') } }
    runInNewContext(themeScript, { document, localStorage, window: { matchMedia, location: { pathname: '/projects' } } })

    expect(effectiveThemeColor(matchMedia)).toBe(colors[osTheme])
  })

  it('updates both ways when toggling theme', () => {
    for (const theme of ['dark', 'light']) {
      applyTheme(theme)
      expect(effectiveThemeColor(matchMedia)).toBe(colors[theme])
    }
  })

})
