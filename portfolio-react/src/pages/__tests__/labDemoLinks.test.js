import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { researchDeepDives, technicalCaseStudies } from '../../data'
import LabPage from '../LabPage.jsx'
import ProjectDeepDivePage from '../ProjectDeepDivePage.jsx'
import ResearchDeepDivePage from '../ResearchDeepDivePage.jsx'

function renderRoute(path) {
  return renderToStaticMarkup(
    createElement(MemoryRouter, { initialEntries: [path] },
      createElement(Routes, null,
        createElement(Route, { path: '/projects/:slug', element: createElement(ProjectDeepDivePage) }),
        createElement(Route, { path: '/research/:slug', element: createElement(ResearchDeepDivePage) }),
        createElement(Route, { path: '/lab', element: createElement(LabPage) }),
      ),
    ),
  )
}

const deepDives = [
  ...technicalCaseStudies.map(study => ({ route: '/projects', count: 2, ...study })),
  ...researchDeepDives.map(study => ({ route: '/research', count: 1, ...study })),
].filter(study => study.demoModuleId)

function expectSelected(path, moduleId) {
  const html = renderRoute(path)
  expect(html).toMatch(new RegExp(`id="lab-tab-${moduleId}"[^>]*aria-selected="true"`))
  expect(html).toMatch(new RegExp(`id="lab-panel-${moduleId}"[^>]*class="lab-module-panel"`))
}

describe('Lab demo links', () => {
  it.each(deepDives)('$route/$slug links to its own demo', ({ route, slug, count, demoModuleId }) => {
    const html = renderRoute(`${route}/${slug}`)
    const links = [...html.matchAll(/href="(\/lab[^"]*)"/g)].map(([, href]) => href)
    expect(links).toEqual(Array(count).fill(`/lab?module=${demoModuleId}`))
    expectSelected(links[0], demoModuleId)
  })

  it('selects the requested demo on a direct visit', () => {
    expectSelected('/lab?module=agent-run-viewer', 'agent-run-viewer')
  })

  it.each(['llama-3b-reasoning', 'tinymathreason-1b'])('shows the Lab module title in the %s research hero', (slug) => {
    const html = renderRoute(`/research/${slug}`)
    const hero = html.match(/<header class="article-hero">.*?<\/header>/s)?.[0]
    expect(hero).toContain('Lab module · Model Training Panel')
  })

  it.each(['Metrics', 'Artifacts'])('uses the readable text token for the %s label', (label) => {
    const html = renderRoute('/lab?module=model-training-panel')
    expect(html).toMatch(new RegExp(`<div style="[^"]*;color:var\\(--color-text-muted\\);[^"]*">${label}</div>`))
  })

  it.each(['/lab', '/lab?module=not-a-demo'])('%s selects the default demo', (path) => {
    expectSelected(path, 'alpha-trace-replay')
  })
})

describe('Lab module sizing', () => {
  const css = readFileSync(new URL('../../index.css', import.meta.url), 'utf8')

  it.each([
    ['model-training-panel', 390, '0'],
    ['alpha-trace-replay', 320, '0'],
    ['model-training-panel', 1440, ''],
    ['alpha-trace-replay', 1440, ''],
  ])('gives %s the expected grid-item minimum width at %ipx', async (moduleId, width, minWidth) => {
    const window = new Window({ width })
    try {
      window.document.body.innerHTML = `<style>${css}</style>${renderRoute(`/lab?module=${moduleId}`)}`
      const panel = window.document.getElementById(`lab-panel-${moduleId}`)
      expect(window.getComputedStyle(panel).minWidth).toBe(minWidth)
    } finally {
      await window.happyDOM.close()
    }
  })
})

describe('Lab step focus styles', () => {
  it.each([
    ['alpha-trace-replay', '.trace-replay-steps button'],
    ['agent-run-viewer', '.arv-desktop nav button'],
    ['agent-run-viewer', '.arv-mobile button[aria-expanded]'],
  ])('leaves %s controls (%s) eligible for the shared focus outline', async (moduleId, selector) => {
    const window = new Window()
    try {
      window.document.body.innerHTML = renderRoute(`/lab?module=${moduleId}`)
      const buttons = [...window.document.querySelectorAll(selector)]
      expect(buttons.length).toBeGreaterThan(0)
      for (const button of buttons) {
        expect(button.getAttribute('style')).not.toMatch(/(?:^|;)outline(?:-style)?:\s*none\b/)
      }
    } finally {
      await window.happyDOM.close()
    }
  })
})
