import { useEffect } from 'react'
import { useSpring, useTransform } from 'framer-motion'

/**
 * Count-up for stat values like '100+', '3.5+', '75%', '1,240'.
 * Returns { value, suffix } where value counts up once `active` is true.
 * `value` is a motion value so a motion element can paint frames without React renders.
 */
export function useCountUp(raw, { duration = 1200, active = true } = {}) {
  const match = String(raw).match(/^([\d,]+(?:\.(\d+))?)(.*)$/)
  const precision = match?.[2]?.length ?? 0
  const target = match ? Number.parseFloat(match[1].replace(/,/g, '')) : 0
  const suffix = match ? match[3] : String(raw)
  const seconds = duration > 0 ? duration / 1000 : 0

  // Start on the final number so an inactive stat matches the previous hook.
  const spring = useSpring(target, { duration: seconds, bounce: 0 })
  const display = useTransform(spring, (current) => {
    if (target < 1000) return current.toFixed(precision)
    return current.toLocaleString('en-US', { minimumFractionDigits: precision, maximumFractionDigits: precision })
  })

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!active || reduce || seconds === 0) {
      spring.jump(target)
      return () => spring.stop()
    }
    // jump snaps. set() on a spring that already sits on `target` does not move.
    spring.jump(0)
    spring.set(target)
    return () => spring.stop()
  }, [active, target, seconds, spring])

  return {
    value: display,
    suffix,
  }
}
