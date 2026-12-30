import { useEffect } from 'react'
import { animate, useMotionValue, useTransform } from 'framer-motion'
import { formatCountValue, parseCountValue } from '../../lib/countValue'

/**
 * Count-up for stat values like '100+', '3.5+', '75%', '1,240'.
 * Returns { prefix, value, suffix } where value counts up once `active` is true.
 * `value` is a motion value so a motion element can paint frames without React renders.
 */
export function useCountUp(raw, { duration = 1200, active = true } = {}) {
  const parsed = parseCountValue(raw)
  const { target = 0, precision = 0, prefix = '', suffix = String(raw) } = parsed ?? {}
  const seconds = duration > 0 ? duration / 1000 : 0

  const count = useMotionValue(target)
  const display = useTransform(count, (current) => formatCountValue(current, precision, target >= 1000))

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!active || reduce || seconds === 0) {
      count.jump(target)
      return undefined
    }
    count.jump(0)
    const controls = animate(count, target, { duration: seconds, ease: 'easeOut' })
    return () => controls.stop()
  }, [active, target, seconds, count])

  return {
    prefix,
    value: display,
    suffix,
  }
}
