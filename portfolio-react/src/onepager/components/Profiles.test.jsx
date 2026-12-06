// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import Profiles from './Profiles'

it('makes the GitHub contribution heatmap a named keyboard stop', () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    act(() => root.render(<Profiles />))

    const heatmap = host.querySelector('[role="region"][aria-label="GitHub contribution heatmap"]')
    expect(heatmap).not.toBeNull()
    expect(heatmap.getAttribute('tabindex')).toBe('0')
    expect(heatmap.querySelector('img').getAttribute('src')).toBe('/gh-contributions.svg')
  } finally {
    act(() => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
