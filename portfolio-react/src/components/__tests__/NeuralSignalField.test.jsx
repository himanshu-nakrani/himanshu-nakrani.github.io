// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

let reducedMotion = false

vi.mock('framer-motion', () => ({
  useReducedMotion: () => reducedMotion,
}))

import NeuralSignalField from '../NeuralSignalField'

function createMockContext() {
  return {
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    lineWidth: 0,
    strokeStyle: '',
    globalAlpha: 1,
  }
}

describe('NeuralSignalField', () => {
  let host
  let root
  let ctx
  let resizeCallbacks
  let rafCallbacks
  let nextRafId
  let rafSpy
  let cancelRafSpy

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    reducedMotion = false
    ctx = createMockContext()
    resizeCallbacks = []
    rafCallbacks = new Map()
    nextRafId = 1

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx)

    class MockResizeObserver {
      constructor(cb) {
        this.cb = cb
        resizeCallbacks.push(cb)
      }
      observe() {}
      disconnect() {}
    }

    class MockIntersectionObserver {
      constructor(cb) {
        this.cb = cb
      }
      observe() {}
      disconnect() {}
    }

    vi.stubGlobal('ResizeObserver', MockResizeObserver)
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)

    rafSpy = vi.fn((cb) => {
      const id = nextRafId++
      rafCallbacks.set(id, cb)
      return id
    })
    cancelRafSpy = vi.fn((id) => {
      rafCallbacks.delete(id)
    })
    vi.stubGlobal('requestAnimationFrame', rafSpy)
    vi.stubGlobal('cancelAnimationFrame', cancelRafSpy)

    host = document.createElement('div')
    host.getBoundingClientRect = () => ({ width: 800, height: 480, top: 0, left: 0, right: 800, bottom: 480 })
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    delete document.documentElement.dataset.theme
    delete document.documentElement.dataset.design
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('draws once and does not schedule a rAF loop in reduced-motion mode, while redrawing on resize and theme/design changes', async () => {
    reducedMotion = true
    act(() => root.render(<NeuralSignalField />))

    expect(ctx.clearRect).toHaveBeenCalledTimes(1)
    expect(rafSpy).not.toHaveBeenCalled()

    // Resize triggers a redraw without starting a loop
    act(() => {
      for (const cb of resizeCallbacks) cb()
    })
    expect(ctx.clearRect).toHaveBeenCalledTimes(2)
    expect(rafSpy).not.toHaveBeenCalled()

    // Theme change triggers a redraw without starting a loop
    await act(async () => {
      document.documentElement.dataset.theme = 'dark'
      await Promise.resolve()
    })
    expect(ctx.clearRect).toHaveBeenCalledTimes(3)
    expect(rafSpy).not.toHaveBeenCalled()

    // Design mode change triggers a redraw without starting a loop
    await act(async () => {
      document.documentElement.dataset.design = 'instrument'
      await Promise.resolve()
    })
    expect(ctx.clearRect).toHaveBeenCalledTimes(4)
    expect(rafSpy).not.toHaveBeenCalled()
  })

  it('runs the rAF animation loop in normal-motion mode and cancels it on unmount', () => {
    reducedMotion = false
    act(() => root.render(<NeuralSignalField />))

    expect(ctx.clearRect).toHaveBeenCalledTimes(1)
    expect(rafSpy).toHaveBeenCalledTimes(1)

    const firstId = rafSpy.mock.results[0].value
    const tick = rafCallbacks.get(firstId)
    expect(typeof tick).toBe('function')

    act(() => tick(100))
    expect(ctx.clearRect).toHaveBeenCalledTimes(2)
    expect(rafSpy).toHaveBeenCalledTimes(2)

    const latestId = rafSpy.mock.results[1].value
    act(() => root.unmount())
    expect(cancelRafSpy).toHaveBeenCalledWith(latestId)
  })
})
