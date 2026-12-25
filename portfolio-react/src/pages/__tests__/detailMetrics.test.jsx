import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import { parse } from 'postcss'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, it } from 'vitest'
import ProjectDeepDivePage from '../ProjectDeepDivePage.jsx'
import ResearchDeepDivePage from '../ResearchDeepDivePage.jsx'

const css = readFileSync(new URL('../../index.css', import.meta.url), 'utf8')

function declaredFontSize(value) {
  const inline = parse(value.getAttribute('style') ?? '')
    .nodes.find(node => node.type === 'decl' && node.prop === 'font-size')
  if (inline) return inline.value

  let fontSize
  for (const style of value.closest('section').querySelectorAll('style')) {
    parse(style.textContent).walkRules(rule => {
      if (value.matches(rule.selector)) {
        rule.walkDecls('font-size', declaration => { fontSize = declaration.value })
      }
    })
  }
  return fontSize
}

it.each([
  ['projects', 'agent-forge', ProjectDeepDivePage, 'Built-in', false],
  ['projects', 'fund-prospectus-rag', ProjectDeepDivePage, 'Source-aware', true],
  ['research', 'tinymathreason-1b', ResearchDeepDivePage, '54,363', false],
])('sets container-relative sizing for /%s/%s metrics at 320px', async (route, slug, Page, metric, wraps) => {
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
    expect(declaredFontSize(value)).toMatch(/\bcqi\b|\dcqi\b/)
    if (wraps) {
      const line = window.getComputedStyle(value.firstElementChild)
      expect(line.whiteSpace).not.toBe('nowrap')
      expect(window.getComputedStyle(value).overflowWrap).toBe('anywhere')
    }
  } finally {
    await window.happyDOM.close()
  }
})
