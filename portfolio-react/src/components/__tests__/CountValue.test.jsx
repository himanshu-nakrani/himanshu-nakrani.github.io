// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import CountValue from '../CountValue'

let reduceMotion
let frame
let host
let root

vi.mock('framer-motion', () => ({
  useInView: () => true,
  useReducedMotion: () => reduceMotion,
}))

beforeEach(() => {
  reduceMotion = false
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('requestAnimationFrame', (callback) => { frame = callback })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  vi.spyOn(performance, 'now').mockReturnValue(0)
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it.each([
  ['3.5+', '0.0+', '0.6+', '3.5+'],
  ['~1,234.50k', '~0.00k', '~194.53k', '~1,234.50k'],
  ['75%', '0%', '12%', '75%'],
])('animates %s with its source precision and affixes', (value, start, intermediate, end) => {
  act(() => root.render(<CountValue value={value} />))
  expect(host.textContent).toBe(start)
  act(() => frame(-10))
  expect(host.textContent).toBe(start)
  act(() => frame(50))
  expect(host.textContent).toBe(intermediate)
  act(() => frame(900))
  expect(host.textContent).toBe(end)
})

it('renders the exact value without animating in reduced motion', () => {
  reduceMotion = true
  const requestFrame = vi.fn()
  vi.stubGlobal('requestAnimationFrame', requestFrame)
  act(() => root.render(<CountValue value="3.5+" />))
  expect(host.textContent).toBe('3.5+')
  expect(requestFrame).not.toHaveBeenCalled()
})
