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
    expect(host.textContent).toContain('Aegis')
    expect(host.textContent).toContain('Fund Prospectus RAG')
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

it.each([
  ['header', 'projects', 'button[aria-label="Clear search"]'],
  ['empty state', 'no-matching-command-xyz', '[role="listbox"] button'],
])('lets the browser activate the %s Clear search button with Enter', async (_, query, selector) => {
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
    await act(async () => {
      const { set } = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
      set.call(input, query)
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const button = host.querySelector(selector)
    button.focus()
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })

    await act(async () => button.dispatchEvent(enter))

    expect(enter.defaultPrevented).toBe(false)
    expect(host.querySelector('[role="dialog"]')).not.toBeNull()
  } finally {
    await act(async () => root.unmount())
    host.remove()
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.unstubAllGlobals()
  }
})

it('does not run a command on a repeated Enter keydown in the input', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const skipAnimations = MotionGlobalConfig.skipAnimations
  MotionGlobalConfig.skipAnimations = true
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)

  try {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/research']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <CommandPalette initiallyOpen />
        </MemoryRouter>,
      )
    })

    const input = host.querySelector('[role="combobox"]')
    const enter = (repeat) => new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, repeat })

    await act(async () => input.dispatchEvent(enter(true)))
    expect(host.querySelector('[role="dialog"]')).not.toBeNull()

    await act(async () => input.dispatchEvent(enter(false)))
    expect(host.querySelector('[role="dialog"]')).toBeNull()
  } finally {
    await act(async () => root.unmount())
    host.remove()
    MotionGlobalConfig.skipAnimations = skipAnimations
    vi.unstubAllGlobals()
  }
})
