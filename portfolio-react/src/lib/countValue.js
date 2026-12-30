export function parseCountValue(raw) {
  const match = String(raw ?? '').match(/^([<>≤≥~≈+$€£¥-]*\s*)((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?)(.*)$/)
  if (!match) return null
  const [, prefix, number, fraction, suffix] = match
  const target = Number(number.replace(/,/g, ''))
  if (!Number.isFinite(target)) return null
  return { target, precision: fraction?.length ?? 0, grouped: number.includes(','), prefix, suffix }
}

export function formatCountValue(value, precision, grouped) {
  if (!grouped) return value.toFixed(precision)
  return value.toLocaleString('en-US', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  })
}
