// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import BackToTop from '../BackToTop'

it.each([320, 390, 640, 641])('sizes and positions Back to top at a %ipx viewport', (width) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const previousWidth = window.innerWidth
  window.happyDOM.setViewport({ width })
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    act(() => root.render(<BackToTop />))
    const button = host.querySelector('button[aria-label="Back to top"]')
    const style = getComputedStyle(button)
    const mobile = width <= 640
    const size = mobile ? '40px' : '48px'
    expect(style.width).toBe(size)
    expect(style.height).toBe(size)
    if (mobile) {
      expect(style.right).toBe('calc(8px + env(safe-area-inset-right, 0px))')
      expect(style.bottom).toBe('calc(8px + env(safe-area-inset-bottom, 0px))')
    }

    const icon = button.querySelector('svg')
    expect(getComputedStyle(icon).width || icon.getAttribute('width')).toBe(mobile ? '18px' : '20')
  } finally {
    act(() => root.unmount())
    host.remove()
    window.happyDOM.setViewport({ width: previousWidth })
    vi.unstubAllGlobals()
  }
})
