// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import Navbar from '../Navbar'

it('uses overflow-safe centering for the scrollable navigation links', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    await act(async () => root.render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Navbar isDark={false} designMode="classic" />
      </MemoryRouter>,
    ))

    const list = host.querySelector('nav[aria-label="Main navigation"] ul')
    expect(list.firstElementChild.textContent).toBe('Projects')
    expect(getComputedStyle(list).overflowX).toBe('auto')
    expect(getComputedStyle(list).justifyContent).toBe('flex-start')
    expect(getComputedStyle(list.firstElementChild).marginInlineStart).toBe('auto')
    expect(getComputedStyle(list.lastElementChild).marginInlineEnd).toBe('auto')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})
