// @vitest-environment happy-dom

import { readFileSync } from 'node:fs'
import { MotionConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import Nav from './Nav'

let host
let root
let style

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  window.happyDOM.setViewport({ width: 844, height: 390 })
  style = document.head.appendChild(document.createElement('style'))
  style.textContent = readFileSync('src/onepager/onepager.css', 'utf8')
  host = document.body.appendChild(document.createElement('div'))
  host.className = 'op'
  root = createRoot(host)
  act(() => root.render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <MotionConfig isStatic>
        <Nav isDark={false} />
      </MotionConfig>
    </MemoryRouter>,
  ))
  act(() => host.querySelector('button[aria-label="Open menu"]').click())
})

afterEach(() => {
  act(() => root?.unmount())
  host?.remove()
  style?.remove()
  vi.unstubAllGlobals()
})

it('limits the open menu to the dynamic viewport below the fixed header and permits vertical scrolling', () => {
  const menu = host.querySelector('nav[aria-label="Mobile"]')
  const menuStyle = window.getComputedStyle(menu)

  expect(menuStyle.overflowY).toBe('auto')
  expect(menuStyle.maxHeight).toBe(`calc(100dvh - ${menuStyle.top})`)
  expect(menuStyle.overscrollBehaviorY).toBe('contain')
  expect(menuStyle.overscrollBehaviorX || 'auto').toBe('auto')
})

it('restores focus to the disclosure button when Escape closes a menu link', () => {
  const toggle = host.querySelector('button[aria-label="Close menu"]')
  const link = host.querySelector('nav[aria-label="Mobile"] a')
  link.focus()
  expect(document.activeElement).toBe(link)

  act(() => link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })))

  expect(toggle.getAttribute('aria-expanded')).toBe('false')
  expect(document.activeElement).toBe(toggle)
})
