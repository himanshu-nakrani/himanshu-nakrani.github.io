// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import AegisExample from '../AegisExample'

it('steps through a clarification and a held refund, resetting selection on example changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    await act(async () => root.render(<AegisExample />))
    const output = host.querySelector('[aria-live="polite"]')
    const click = (selector) => act(() => host.querySelector(selector).click())
    const selected = () => host.querySelector('.pathway [aria-pressed="true"]').lastChild.textContent

    expect(output.textContent).toContain('meeting')
    await click('.next')
    expect(selected()).toBe('Agent')
    expect(output.textContent).toContain('What time')
    await click('.next')
    expect(selected()).toBe('Check')
    expect(output.textContent).toContain('Pass · Ask for clarification')
    expect(output.textContent).toContain('What time')
    await click('.next')
    expect(output.textContent).toContain('unchanged')
    await click('.next')
    expect(selected()).toBe('Input')
    expect(output.textContent).toContain('return my order')
    await click('.pathway button:last-child')
    expect(output.textContent).toContain('held for review')
    expect(output.textContent).toContain('Hold · Send for review')
    expect(output.textContent).toContain('you’ll receive a full refund')
    expect(host.querySelector('.example-scenarios [aria-pressed="true"]').textContent).toBe('Refund request')
    await click('.example-scenarios button:first-child')
    expect(selected()).toBe('Input')
    expect(output.textContent).toContain('meeting')
    await click('.example-scenarios button:last-child')
    expect(selected()).toBe('Input')
    expect(output.textContent).toContain('return my order')
  } finally {
    act(() => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  }
})

it('runs the example through each node and cancels when the scenario changes', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.useFakeTimers()
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  try {
    await act(async () => root.render(<AegisExample />))
    const run = host.querySelector('.example-run')
    const output = host.querySelector('.output')
    const advance = () => act(() => vi.advanceTimersByTime(950))

    act(() => run.click())
    expect(run.textContent).toBe('Stop run')
    await advance()
    expect(output.textContent).toContain('What time')
    await advance()
    expect(output.textContent).toContain('Pass · Ask for clarification')
    await advance()
    expect(output.textContent).toContain('The meeting is unchanged.')
    expect(run.textContent).toBe('Run example')

    act(() => run.click())
    act(() => host.querySelector('.example-scenarios button:last-child').click())
    await advance()
    expect(output.textContent).toContain('Can I return my order?')
  } finally {
    act(() => root.unmount())
    host.remove()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  }
})
