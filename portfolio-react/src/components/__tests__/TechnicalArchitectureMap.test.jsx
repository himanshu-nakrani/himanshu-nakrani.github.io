// @vitest-environment happy-dom

import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import TechnicalArchitectureMap from '../TechnicalArchitectureMap'

vi.mock('framer-motion', async (importOriginal) => ({
  ...await importOriginal(),
  useReducedMotion: () => true,
}))

const stages = [
  { id: 'input', label: 'Input', detail: 'Read input' },
  { id: 'processing', label: 'Processing', detail: 'Process input' },
  { id: 'output', label: 'Output', detail: 'Show output' },
]

function Architecture() {
  const [active, setActive] = useState(stages[0].id)
  return <TechnicalArchitectureMap stages={stages} activeStage={active} onStageChange={setActive} />
}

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
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const layouts = [
  { layout: 'desktop', width: 1440, orientation: 'horizontal', forward: 'ArrowRight', back: 'ArrowLeft', cross: 'ArrowDown' },
  { layout: 'mobile', width: 390, orientation: 'vertical', forward: 'ArrowDown', back: 'ArrowUp', cross: 'ArrowRight' },
]

it.each([641, 768, 1024, 1072])('uses the vertical stage list at %ipx', async width => {
  window.happyDOM.setViewport({ width, height: 900 })
  await act(async () => root.render(<Architecture />))
  const list = container.querySelector('[role="tablist"]')
  const tabs = tabsIn(list, 'mobile')
  expect(list.getAttribute('aria-orientation')).toBe('vertical')
  expect(tabs).toHaveLength(stages.length)

  tabs[0].focus()
  await act(async () => tabs[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })))
  expect(document.activeElement).toBe(tabs[1])
  expect(tabs[1].getAttribute('aria-selected')).toBe('true')
})

function tabsIn(list, layout) {
  return Array.from(list.querySelectorAll('[role="tab"]'))
    .filter(tab => !tab.closest(layout === 'mobile' ? '.tam-desktop' : '.tam-mobile'))
}

it.each(layouts)('moves focus and selection together with $layout navigation keys', async ({ layout, width, orientation, forward, back, cross }) => {
  window.happyDOM.setViewport({ width, height: 900 })
  await act(async () => root.render(<Architecture />))
  const list = container.querySelector('[role="tablist"]')
  const tabs = tabsIn(list, layout)
  expect(tabs).toHaveLength(stages.length)
  tabs[0].focus()

  for (const [key, next] of [[forward, 1], [back, 0], [back, 2], [forward, 0], ['End', 2], ['Home', 0], [cross, 0]]) {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    await act(async () => document.activeElement.dispatchEvent(event))
    expect(tabs[next].getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(tabs[next])
    expect(tabs.map(tab => tab.tabIndex)).toEqual(tabs.map((_, i) => i === next ? 0 : -1))
    expect(event.defaultPrevented).toBe(key !== cross)
  }
  expect(list.getAttribute('aria-orientation')).toBe(orientation)
})

it('preserves focus on the selected tab when resizing across the breakpoint', async () => {
  window.happyDOM.setViewport({ width: 1440, height: 900 })
  await act(async () => root.render(<Architecture />))
  const list = container.querySelector('[role="tablist"]')
  list.querySelector('[aria-selected="true"]').focus()
  await act(async () => {
    document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
  })
  const selectedId = list.querySelector('[aria-selected="true"]').id
  expect(document.activeElement.id).toBe(selectedId)

  for (const { width, orientation } of [layouts[1], layouts[0]]) {
    await act(async () => window.happyDOM.setViewport({ width, height: 900 }))
    expect(list.getAttribute('aria-orientation')).toBe(orientation)
    const selected = list.querySelector('[aria-selected="true"]')
    expect(selected.id).toBe(selectedId)
    expect(document.activeElement).toBe(selected)
  }
})

it('does not take focus from outside the tablist when resizing', async () => {
  window.happyDOM.setViewport({ width: 1440, height: 900 })
  await act(async () => root.render(<><Architecture /><button>Outside</button></>))
  const outside = container.querySelector('button:not([role])')
  container.querySelector('[aria-selected="true"]').focus()
  outside.focus()
  await act(async () => window.happyDOM.setViewport({ width: 390, height: 900 }))
  expect(container.querySelector('[role="tablist"]').getAttribute('aria-orientation')).toBe('vertical')
  expect(document.activeElement).toBe(outside)

  outside.blur()
  await act(async () => window.happyDOM.setViewport({ width: 1440, height: 900 }))
  expect(container.querySelector('[role="tablist"]').getAttribute('aria-orientation')).toBe('horizontal')
  expect(document.activeElement).toBe(document.body)
})

it.each(layouts)('links every $layout tab and panel without sharing IDs between maps', async ({ layout, width }) => {
  window.happyDOM.setViewport({ width, height: 900 })
  await act(async () => root.render(<><Architecture /><Architecture /></>))
  const lists = Array.from(container.querySelectorAll('[role="tablist"]'))
  const tabs = lists.flatMap(list => tabsIn(list, layout))
  const ids = new Set()

  for (const tab of tabs) {
    expect(tab.id).not.toBe('')
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    expect(panel).not.toBeNull()
    expect(panel.getAttribute('role')).toBe('tabpanel')
    expect(panel.getAttribute('aria-labelledby')).toBe(tab.id)
    expect(panel.hidden).toBe(tab.getAttribute('aria-selected') !== 'true')
    ids.add(tab.id).add(panel.id)
  }
  expect(ids.size).toBe(4 * stages.length)

  const next = tabs[1]
  await act(async () => next.click())
  expect(document.getElementById(next.getAttribute('aria-controls')).hidden).toBe(false)
  expect(document.getElementById(tabs[0].getAttribute('aria-controls')).hidden).toBe(true)
})
