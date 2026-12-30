import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { formatCountValue, parseCountValue } from '../lib/countValue'

export default function CountValue({ value, className, style }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduceMotion = useReducedMotion()
  const parsed = parseCountValue(value)
  const target = parsed?.target
  const [display, setDisplay] = useState(() => (parsed && !reduceMotion ? 0 : target))

  useEffect(() => {
    if (target == null || !inView || reduceMotion) return undefined
    const start = performance.now()
    const duration = 900
    let frame = 0
    const tick = (now) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration))
      const eased = 1 - (1 - progress) ** 3
      setDisplay(progress === 1 ? target : target * eased)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, reduceMotion, target])

  if (!parsed || display == null) {
    return <span ref={ref} className={className} style={style}>{value}</span>
  }

  return (
    <span ref={ref} className={className} style={style} aria-label={String(value)}>
      {reduceMotion || display === target
        ? value
        : `${parsed.prefix}${formatCountValue(display, parsed.precision, parsed.grouped)}${parsed.suffix}`}
    </span>
  )
}
