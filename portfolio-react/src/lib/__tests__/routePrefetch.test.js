import { afterEach, expect, it, vi } from 'vitest'
import { warmPrimaryRoutes } from '../routePrefetch'

afterEach(() => {
  vi.unstubAllGlobals()
})

it.each([
  ['data saver on 4G', { saveData: true, effectiveType: '4g' }, false],
  ['slow 2G', { effectiveType: 'slow-2g' }, false],
  ['2G', { effectiveType: '2g' }, false],
  ['3G', { effectiveType: '3g' }, false],
  ['4G', { effectiveType: '4g' }, true],
  ['unknown connection', undefined, true],
])('uses the idle route warming policy for %s', (_label, connection, shouldWarm) => {
  const requestIdleCallback = vi.fn()
  vi.stubGlobal('navigator', { connection })
  vi.stubGlobal('window', { requestIdleCallback, location: { origin: 'https://example.com' } })

  warmPrimaryRoutes('/')

  expect(requestIdleCallback).toHaveBeenCalledTimes(Number(shouldWarm))
})
