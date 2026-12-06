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
