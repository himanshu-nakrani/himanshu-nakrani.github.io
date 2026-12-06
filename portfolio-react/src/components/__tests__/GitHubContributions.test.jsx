// @vitest-environment happy-dom

import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionGlobalConfig } from 'framer-motion'
import { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GitHubContributionHeatmap from '../GitHubContributionHeatmap'
import LiveContributionStream from '../LiveContributionStream'

const snapshot = {
  defaultYear: 'last',
  availableYears: ['last'],
  years: {
    last: {
      total: 3,
      contributions: [
        { date: '2026-07-23', count: 3, level: 1 },
        { date: '2026-07-24', count: 0, level: 0 },
        { date: '2026-07-25', count: 0, level: 0 },
        { date: '2026-07-26', count: 0, level: 0 },
        { date: '2026-07-27', count: 0, level: 0 },
        { date: '2026-07-28', count: 0, level: 0 },
        { date: '2026-07-29', count: 0, level: 0 },
        { date: '2026-07-30', count: 0, level: 0 },
      ],
    },
  },
}

describe('GitHub contributions', () => {
  let host
  let root

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-12-06T12:00:00Z'))
    MotionGlobalConfig.skipAnimations = true
    host = document.body.appendChild(document.createElement('div'))
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    MotionGlobalConfig.skipAnimations = false
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function render(liveResponse) {
    const fetch = vi.fn((url) => {
      if (url === '/gh-contributions.json') return Promise.resolve(Response.json(snapshot))
      if (url === '/leetcode-contributions.json') return Promise.resolve(Response.json([]))
      return liveResponse
    })
    vi.stubGlobal('fetch', fetch)
    act(() => root.render(
      <SWRConfig value={{ provider: () => new Map() }}>
        <GitHubContributionHeatmap />
        <LiveContributionStream />
      </SWRConfig>,
    ))
    return fetch
  }

  function expectSnapshot() {
    expect(host.querySelector('[data-col][aria-label*="Jul 23"]')).not.toBeNull()
    expect(host.textContent).toContain('Updated through 2026-07-23')
  }

  it('keeps one calendar day in the Tab order and exposes daily details with arrow keys', async () => {
    render(Promise.resolve(new Response(null, { status: 503 })))
    await act(async () => {})

    const calendar = host.querySelector('[aria-label="GitHub daily contribution heatmap"]')
    const tabStops = () => Array.from(calendar.querySelectorAll('[tabindex="0"]'))
    expect(tabStops()).toHaveLength(1)
    const firstDay = tabStops()[0]
    expect(firstDay.getAttribute('aria-label')).toContain('3 contributions on Thu, Jul 23')
    expect(firstDay.getAttribute('role')).not.toBe('button')
    act(() => firstDay.focus())
    expect(host.textContent).toContain('3 contributions · Thu, Jul 23')

    function pressOnDay(key) {
      act(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', {
        key, bubbles: true, cancelable: true,
      })))
    }

    pressOnDay('ArrowRight')
    const nextWeek = document.activeElement
    expect(nextWeek.getAttribute('aria-label')).toContain('0 contributions on Thu, Jul 30')
    expect(host.textContent).toContain('0 contributions · Thu, Jul 30')
    expect(tabStops()).toEqual([nextWeek])

    pressOnDay('ArrowRight')
    pressOnDay('ArrowDown')
    expect(document.activeElement).toBe(nextWeek)
    pressOnDay('ArrowUp')
    expect(document.activeElement.getAttribute('aria-label')).toContain('Wed, Jul 29')
  })

  it('puts the named contribution track in the keyboard tab order', async () => {
    render(Promise.resolve(new Response(null, { status: 503 })))
    await act(async () => {})

    const track = host.querySelector('.activity-stream__track')
    expect(track?.tabIndex).toBe(0)
    expect(track?.getAttribute('role')).toBe('region')
    expect(track?.getAttribute('aria-label')).toBe('1 recent contribution events')
  })

  it('keeps focus and hover tooltips inside the scrollport edges', async () => {
    render(Promise.resolve(new Response(null, { status: 503 })))
    await act(async () => {})

    const calendar = host.querySelector('[aria-label="GitHub daily contribution heatmap"]')
    const scrollport = calendar.parentElement.parentElement
    const firstDay = calendar.querySelector('[tabindex="0"]')
    const otherDay = calendar.querySelector('[data-col="1"][data-row="4"]')
    Object.defineProperties(scrollport, { clientWidth: { value: 100 }, clientHeight: { value: 120 } })
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      if (this === scrollport) return new DOMRect(20, 30, 100, 120)
      if (this === firstDay) return new DOMRect(23, 48, 11, 11)
      if (this === otherDay) return new DOMRect(108, 90, 11, 11)
      return new DOMRect(0, 0, 80, 26)
    })

    try {
      const tooltip = () => calendar.parentElement.querySelector('div[aria-hidden="true"]')
      act(() => firstDay.focus())
      expect([tooltip().style.left, tooltip().style.top]).toEqual(['0px', '37px'])

      act(() => otherDay.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })))
      expect([tooltip().style.left, tooltip().style.top]).toEqual(['20px', '26px'])

      act(() => {
        scrollport.scrollLeft = 12
        scrollport.dispatchEvent(new Event('scroll'))
      })
      expect(tooltip().style.left).toBe('32px')
    } finally {
      act(() => firstDay.blur())
      rect.mockRestore()
    }
  })

  it('shows the snapshot first, then shares one live refresh between the heatmap and stream', async () => {
    const live = Promise.withResolvers()
    const fetch = render(live.promise)
    await act(async () => {})
    expectSnapshot()

    await act(async () => {
      live.resolve(Response.json({
        contributions: [
          { date: '2026-12-31', count: 0, level: 0 },
          { date: '2026-12-06', count: 5, level: 1 },
          { date: '2025-12-06', count: 7, level: 2 },
        ],
      }))
    })

    expect(host.querySelector('[data-col][aria-label*="Dec 6, 2026"]')).not.toBeNull()
    expect(host.querySelector('[data-col][aria-label*="Dec 31"]')).toBeNull()
    expect(host.querySelector('[data-col][aria-label*="Dec 6, 2025"]')).toBeNull()
    expect(host.textContent).toContain('Updated through 2026-12-06')
    expect(Array.from(host.querySelectorAll('select option'), (option) => option.value))
      .toEqual(['last', '2026', '2025'])
    expect(fetch.mock.calls.filter(([url]) => url.startsWith('https://github-contributions-api.jogruber.de/')))
      .toHaveLength(1)
  })

  it('keeps the snapshot for both views when the live request fails', async () => {
    const fetch = render(Promise.resolve(new Response(null, { status: 503 })))
    await act(async () => {})

    expectSnapshot()
    expect(fetch.mock.calls.some(([url]) => url.startsWith('https://github-contributions-api.jogruber.de/')))
      .toBe(true)
  })
})
