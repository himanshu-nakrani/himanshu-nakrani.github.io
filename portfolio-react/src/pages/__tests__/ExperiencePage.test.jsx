// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import ExperiencePage from '../ExperiencePage'

vi.mock('framer-motion', async (importOriginal) => ({
  ...await importOriginal(),
  useInView: () => false,
  useReducedMotion: () => true,
}))

it.each(['focus', 'hover', 'click'])('dismisses a detail card opened by %s on Escape', async (interaction) => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/experience']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <ExperiencePage />
        </MemoryRouter>
      )
    })

    const panel = container.querySelector('#xp-detail-alpha-copilot')
    const trigger = container.querySelector(`[aria-controls="${panel.id}"]`)
    await act(async () => {
      if (interaction === 'focus') trigger.focus()
      else if (interaction === 'hover') trigger.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))
      else trigger.click()
    })
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(panel.getAttribute('aria-hidden')).toBe('false')

    await act(async () => {
      (interaction === 'focus' ? trigger : document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(panel.getAttribute('aria-hidden')).toBe('true')

    if (interaction === 'focus') {
      expect(document.activeElement).toBe(trigger)
      await act(async () => trigger.blur())
      await act(async () => trigger.focus())
      expect(trigger.getAttribute('aria-expanded')).toBe('true')
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
