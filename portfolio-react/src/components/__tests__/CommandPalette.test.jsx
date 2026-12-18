// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionGlobalConfig } from 'framer-motion'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import CommandPalette from '../CommandPalette'

it('only references an active option when the option exists', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <CommandPalette initiallyOpen />
        </MemoryRouter>,
      )
    })

    const input = host.querySelector('[role="combobox"]')
    const activeOption = () => host.querySelector('[role="option"][aria-selected="true"]')
    expect(activeOption()).not.toBeNull()
    expect(input.getAttribute('aria-activedescendant')).toBe(activeOption().id)

    await act(async () => {
      const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      set.call(input, 'no-matching-command-xyz')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    expect(host.textContent).toContain('No results found')
    expect(host.querySelector('[role="option"]')).toBeNull()
    expect(input.hasAttribute('aria-activedescendant')).toBe(false)

    await act(async () => host.querySelector('button[aria-label="Clear search"]').click())

    expect(activeOption()).not.toBeNull()
    expect(input.getAttribute('aria-activedescendant')).toBe(activeOption().id)
  } finally {
    await act(async () => root.unmount())
    host.remove()
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.unstubAllGlobals()
  }
})

it('wraps long unbroken no-match queries inside the results container', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <CommandPalette initiallyOpen />
        </MemoryRouter>,
      )
    })

    const input = host.querySelector('[role="combobox"]')
    const longQuery = 'w'.repeat(100)

    await act(async () => {
      const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      set.call(input, longQuery)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const listbox = host.querySelector('#cmd-listbox')
    const emptyMessage = Array.from(listbox.querySelectorAll('p')).find((p) =>
      p.textContent.includes(longQuery),
    )

    expect(emptyMessage).toBeDefined()
    expect(emptyMessage.style.maxWidth).toBe('100%')
    expect(emptyMessage.style.overflowWrap).toBe('anywhere')
  } finally {
    await act(async () => root.unmount())
    host.remove()
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.unstubAllGlobals()
  }
})
