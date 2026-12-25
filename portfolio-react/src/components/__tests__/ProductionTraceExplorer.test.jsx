// @vitest-environment happy-dom

import { readFileSync } from 'node:fs'
import { MotionConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import ProductionTraceExplorer from '../ProductionTraceExplorer'

it.each([
  [640, 'column', false],
  [641, 'row', true],
])('shows pipeline beams only in the horizontal layout (%ipx)', async (width, direction, showBeams) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 50))
  window.happyDOM.setViewport({ width, height: 900 })
  const style = document.head.appendChild(document.createElement('style'))
  style.textContent = readFileSync('src/index.css', 'utf8')
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => root.render(
      <MotionConfig isStatic>
        <ProductionTraceExplorer />
      </MotionConfig>,
    ))
    const pipeline = container.querySelector('.trace-stages')
    const beams = [...pipeline.querySelectorAll('svg[aria-hidden="true"]')]
    expect(window.getComputedStyle(pipeline).flexDirection || 'row').toBe(direction)
    expect(beams).toHaveLength(pipeline.querySelectorAll('[role="tab"]').length - 1)
    expect(beams.filter(beam => window.getComputedStyle(beam).display !== 'none'))
      .toHaveLength(showBeams ? beams.length : 0)
  } finally {
    await act(async () => root.unmount())
    style.remove()
    container.remove()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  }
})

it('uses the layout’s arrow keys without losing the selected tab across the breakpoint', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.happyDOM.setViewport({ width: 641, height: 900 })
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => root.render(<MotionConfig isStatic><ProductionTraceExplorer /></MotionConfig>))
    const list = container.querySelector('[role="tablist"]')
    const tabs = [...list.querySelectorAll('[role="tab"]')]
    tabs[0].focus()

    const checkKey = async (key, index, handled = true) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      await act(async () => document.activeElement.dispatchEvent(event))
      expect(event.defaultPrevented).toBe(handled)
      expect(document.activeElement).toBe(tabs[index])
      expect(list.querySelector('[aria-selected="true"]')).toBe(tabs[index])
      expect(tabs.map(tab => tab.tabIndex)).toEqual(tabs.map((_, i) => i === index ? 0 : -1))
    }

    expect(list.getAttribute('aria-orientation') ?? 'horizontal').toBe('horizontal')
    await checkKey('ArrowDown', 0, false)
    await checkKey('ArrowRight', 1)
    await act(async () => window.happyDOM.setViewport({ width: 640, height: 900 }))
    expect(list.getAttribute('aria-orientation')).toBe('vertical')
    expect(document.activeElement).toBe(tabs[1])
    await checkKey('ArrowRight', 1, false)
    await checkKey('ArrowUp', 0)
    await checkKey('ArrowUp', tabs.length - 1)
    await checkKey('ArrowDown', 0)
    await checkKey('End', tabs.length - 1)
    await checkKey('Home', 0)
    await act(async () => window.happyDOM.setViewport({ width: 641, height: 900 }))
    expect(list.getAttribute('aria-orientation') ?? 'horizontal').toBe('horizontal')
    await checkKey('ArrowLeft', tabs.length - 1)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})

it('links every tab to a panel and gives only the active panel a tab stop', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => root.render(<MotionConfig isStatic><ProductionTraceExplorer /></MotionConfig>))
    const tabs = [...container.querySelectorAll('[role="tab"]')]
    const checkPanels = (selectedIndex) => {
      for (const [index, tab] of tabs.entries()) {
        const panel = document.getElementById(tab.getAttribute('aria-controls'))
        expect(panel).not.toBeNull()
        expect(panel.getAttribute('role')).toBe('tabpanel')
        expect(panel.getAttribute('aria-labelledby')).toBe(tab.id)
        expect(panel.hidden).toBe(index !== selectedIndex)
        expect(panel.tabIndex).toBe(index === selectedIndex ? 0 : -1)
      }
    }
    checkPanels(0)
    await act(async () => tabs[1].click())
    checkPanels(1)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
