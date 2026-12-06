// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import AgentForgeTopology from '../AgentForgeTopology'

vi.mock('framer-motion', async (importOriginal) => ({
  ...await importOriginal(),
  useReducedMotion: () => true,
}))

it('keeps phone steps and diagram selection in sync without losing branching handoffs', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(async () => root.render(<AgentForgeTopology />))
    const steps = [...container.querySelectorAll('.topology__step')]
    const announcement = container.querySelector('.topology__mobile [aria-live="polite"]')
    expect(announcement.getAttribute('aria-atomic')).toBe('true')
    expect(steps.map(step => step.querySelector('.topology__handoff').textContent)).toEqual([
      'Next Agent Registry',
      'Next Execution Engine',
      'Branches to Tool Runtime + Trace Monitor',
      'Next Evaluation',
      'Next Evaluation',
      'Workflow complete',
    ])

    for (const step of steps) {
      const button = step.querySelector('button')
      await act(async () => button.click())
      expect(button.getAttribute('aria-pressed')).toBe('true')
      const panel = document.getElementById(button.getAttribute('aria-controls'))
      expect(panel.hidden).toBe(false)
      expect(panel.textContent).toBe(container.querySelector('.topology__detail p').textContent)
      expect(container.querySelector('.topology__mobile [aria-live="polite"]')).toBe(announcement)
      expect(announcement.textContent).toBe(container.querySelector('.topology__node.is-active').getAttribute('aria-label'))
      expect(container.querySelectorAll('.topology__step button[aria-pressed="true"]')).toHaveLength(1)
      expect(container.querySelectorAll('.topology__step-detail:not([hidden])')).toHaveLength(1)
      expect(container.querySelector('.topology__node.is-active').getAttribute('aria-label')).toContain(panel.textContent)
    }

    await act(async () => {
      container.querySelector('.topology__node').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    })
    expect(steps[0].querySelector('button').getAttribute('aria-pressed')).toBe('true')
    expect(steps[0].querySelector('.topology__step-detail').hidden).toBe(false)
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
