// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import TrainingTelemetry from '../TrainingTelemetry'

vi.mock('framer-motion', async (importOriginal) => ({
  ...await importOriginal(),
  useReducedMotion: () => true,
}))

it('lists every benchmark with labeled stage scores and bars on the same scale', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  try {
    await act(async () => root.render(<TrainingTelemetry />))
    const list = container.querySelector('ul[role="list"]')
    expect(document.getElementById(list.getAttribute('aria-labelledby')).textContent).toBe('Benchmark accuracy')
    expect([...list.children].map(row => [
      row.querySelector('strong').textContent,
      ...[...row.querySelectorAll('.telemetry__list-score')].map(score => score.textContent),
    ])).toEqual([
      ['GSM8K', 'Base: 1%', 'SFT: 1%', 'GRPO: 2.2%'],
      ['Minerva', 'Base: 0%', 'SFT: 0%', 'GRPO: 2.02%'],
      ['ARC-C', 'Base: 21.7%', 'SFT: 24.66%', 'GRPO: 22.78%'],
      ['MMLU', 'Base: 23.5%', 'SFT: 24.6%', 'GRPO: 23.62%'],
      ['HellaSwag', 'Base: 25.8%', 'SFT: 26.7%', 'GRPO: 26.3%'],
    ])

    for (const score of list.querySelectorAll('.telemetry__list-score')) {
      const value = Number(score.textContent.split(': ')[1].slice(0, -1))
      const track = score.nextElementSibling
      expect(track.getAttribute('aria-hidden')).toBe('true')
      expect(parseFloat(track.firstElementChild.style.width)).toBeCloseTo(value / 30 * 100)
    }
  } finally {
    await act(async () => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
