import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import ProjectDeepDivePage from '../ProjectDeepDivePage.jsx'
import ResearchDeepDivePage from '../ResearchDeepDivePage.jsx'

const css = readFileSync(new URL('../../index.css', import.meta.url), 'utf8')

it.each([
  ['projects', 'agent-forge', ProjectDeepDivePage, 'Built-in', false],
  ['projects', 'fund-prospectus-rag', ProjectDeepDivePage, 'Source-aware', true],
  ['research', 'tinymathreason-1b', ResearchDeepDivePage, '54,363', false],
])('allows /%s/%s metric values to fit their cards at 320px', async (route, slug, Page, metric, wraps) => {
  const html = renderToStaticMarkup(
    <MemoryRouter initialEntries={[`/${route}/${slug}`]}>
      <Routes>
        <Route path={`/${route}/:slug`} element={<Page />} />
      </Routes>
    </MemoryRouter>,
  )
  const window = new Window({ width: 320 })
  try {
    window.document.body.innerHTML = `<style>${css}</style>${html}`
    const values = [...window.document.querySelectorAll(':is(.pddp-metrics-grid, .rddp-metrics-grid) > div > :first-child')]
    const value = values.find(node => (node.getAttribute('aria-label') ?? node.textContent) === metric)
    expect(value).toBeDefined()
    expect(window.getComputedStyle(value.parentElement).getPropertyValue('container-type')).toBe('inline-size')
    if (wraps) {
      const line = window.getComputedStyle(value.firstElementChild)
      expect(line.whiteSpace).not.toBe('nowrap')
      expect(window.getComputedStyle(value).overflowWrap).toBe('anywhere')
    }
  } finally {
    await window.happyDOM.close()
  }
})
