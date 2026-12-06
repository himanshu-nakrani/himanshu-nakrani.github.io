import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useCallback, memo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  buildHeatmapView,
  normalizeHeatmapPayload,
  yearLabel,
  yearSummaryText,
} from '../lib/heatmapView'

const WEEKDAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const VISIBLE_WEEKDAY_ROWS = new Set([1, 3, 5])
const ARROW_OFFSETS = new Map([
  ['ArrowLeft', [-1, 0]],
  ['ArrowRight', [1, 0]],
  ['ArrowUp', [0, -1]],
  ['ArrowDown', [0, 1]],
])

const CELL = 11
const GAP = 3
const RADIUS = 2

function levelBackgrounds() {
  return [
    'color-mix(in srgb, var(--color-text-muted, #888) 12%, transparent)',
    'color-mix(in srgb, var(--heatmap-accent, var(--color-accent)) 22%, transparent)',
    'color-mix(in srgb, var(--heatmap-accent, var(--color-accent)) 45%, transparent)',
    'color-mix(in srgb, var(--heatmap-accent, var(--color-accent)) 72%, transparent)',
    'var(--heatmap-accent, var(--color-accent))',
  ]
}

export default function ContributionHeatmap({
  src,
  data,
  username,
  profileHref,
  title = 'Contribution heatmap',
  unitSingular = 'contribution',
  unitPlural = 'contributions',
  summaryLabel,
  ariaLabel = 'Daily contribution heatmap',
  className = '',
}) {
  const [rawData, setRawData] = useState(null)
  const [error, setError] = useState(false)
  const [hover, setHover] = useState(null)
  const [activeCell, setActiveCell] = useState(null)
  const [hasFocus, setHasFocus] = useState(false)
  const [selectedYear, setSelectedYear] = useState(null)
  const instructionsId = useId()
  const scrollportRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const LEVEL_BG = levelBackgrounds()

  useEffect(() => {
    if (!src) return
    let cancelled = false
    fetch(`${import.meta.env.BASE_URL}${src}`, { cache: 'force-cache' })
      .then((r) => {
        if (!r.ok) throw new Error('fetch failed')
        return r.json()
      })
      .then((j) => { if (!cancelled) setRawData(j) })
      .catch(() => { if (!cancelled) setError(true) })
    return () => { cancelled = true }
  }, [src])

  const payload = useMemo(() => normalizeHeatmapPayload(data ?? rawData), [data, rawData])

  const availableYears = payload?.availableYears ?? []
  const showYearSelector = availableYears.length > 1
  const activeYear = useMemo(() => {
    if (!payload) return null
    if (selectedYear && payload.years[selectedYear]) return selectedYear
    return payload.defaultYear
  }, [payload, selectedYear])
  const activeYearData = activeYear ? payload?.years?.[activeYear] : null

  const view = useMemo(() => {
    if (!activeYearData?.contributions?.length) return null
    return buildHeatmapView(activeYearData.contributions, activeYearData.total)
  }, [activeYearData])

  const resolvedSummaryLabel = summaryLabel
    || (activeYear ? yearSummaryText(activeYear, unitPlural) : `${unitPlural} in the last year`)

  const handleMouseOver = useCallback((e) => {
    const cellEl = e.target.closest('[data-col]')
    if (cellEl) {
      const col = parseInt(cellEl.getAttribute('data-col'), 10)
      const row = parseInt(cellEl.getAttribute('data-row'), 10)
      if (!isNaN(col) && !isNaN(row) && view?.cols[col]?.[row]) {
        setHover({ col, row, day: view.cols[col][row] })
      }
    }
  }, [view])

  const handleMouseOut = useCallback(() => setHover(null), [])

  function handleFocus(e) {
    const { col, row } = e.target.dataset
    if (col === undefined) return
    setActiveCell({ col: Number(col), row: Number(row) })
    setHasFocus(true)
    setHover(null)
  }

  function handleKeyDown(e) {
    const offset = ARROW_OFFSETS.get(e.key)
    const { col, row } = e.target.dataset
    if (!offset || col === undefined || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return

    e.preventDefault()
    const nextCol = Number(col) + offset[0]
    const nextRow = Number(row) + offset[1]
    e.currentTarget.querySelector(`[data-col="${nextCol}"][data-row="${nextRow}"]`)?.focus()
  }

  if (error || (payload && !view)) return null

  const gridW = view ? view.cols.length * (CELL + GAP) - GAP : 0
  const rowStyle = view && {
    display: 'grid',
    gridTemplateColumns: `repeat(${view.cols.length}, ${CELL}px)`,
    columnGap: GAP,
  }
  const activeDay = view?.cols[activeCell?.col]?.[activeCell?.row]
  const tabCell = activeDay ? activeCell : { col: 0, row: view?.cols[0].findIndex(Boolean) }
  const tooltip = hover ?? (hasFocus && activeDay ? { ...activeCell, day: activeDay } : null)
  const href = profileHref || '#'
  const unit = (count) => (count === 1 ? unitSingular : unitPlural)

  return (
    <div
      className={`contribution-heatmap ${className}`.trim()}
      style={{ position: 'relative', background: 'var(--surface, var(--color-surface))' }}
    >
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 12, marginBottom: 14, flexWrap: 'wrap',
      }}>
        <div>
          <p style={{
            fontSize: '0.66rem', color: 'var(--text2, var(--color-text-muted))',
            fontFamily: 'var(--font-mono)', letterSpacing: '0.1em',
            textTransform: 'uppercase', margin: 0,
          }}>
            {title}
          </p>
          {view && (
            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text, var(--color-text))' }}>
              <strong style={{
                fontFamily: 'var(--font-mono)',
                color: 'var(--heatmap-accent, var(--color-accent))',
                fontSize: '0.95rem',
              }}>
                {view.total.toLocaleString()}
              </strong>
              <span style={{ color: 'var(--text2, var(--color-text-muted))' }}> {resolvedSummaryLabel}</span>
            </p>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {showYearSelector && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="sr-only">Select year</span>
              <select
                value={activeYear || ''}
                onChange={(event) => {
                  setSelectedYear(event.target.value)
                  setActiveCell(null)
                  setHover(null)
                }}
                aria-label="Select activity year"
                style={{
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--text, var(--color-text))',
                  background: 'var(--color-surface)',
                  border: '1px solid var(--border, var(--color-border))',
                  borderRadius: 999,
                  padding: '4px 10px',
                  cursor: 'pointer',
                }}
              >
                {availableYears.map((yearKey) => (
                  <option key={yearKey} value={yearKey}>
                    {yearLabel(yearKey, payload.years[yearKey])}
                  </option>
                ))}
              </select>
            </label>
          )}
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: '0.7rem',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text2, var(--color-text-muted))',
              textDecoration: 'none',
              border: '1px solid var(--border, var(--color-border))',
              borderRadius: 999,
              padding: '3px 10px',
            }}
          >
            @{username} ↗
          </a>
        </div>
      </div>

      {!view && (
        <div style={{
          height: 7 * (CELL + GAP) + 30,
          borderRadius: 8,
          background: 'linear-gradient(90deg, var(--surface2, rgba(255,255,255,0.03)), var(--surface, rgba(255,255,255,0.06)), var(--surface2, rgba(255,255,255,0.03)))',
          backgroundSize: '200% 100%',
          animation: 'heatmap-shimmer 1.4s linear infinite',
        }} />
      )}

      {view && (
        <div ref={scrollportRef} style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: 4 }}>
          <span id={instructionsId} className="sr-only">Use the arrow keys to explore daily activity.</span>
          <div style={{
            display: 'inline-grid',
            gridTemplateColumns: `28px ${gridW}px`,
            gridTemplateRows: '14px auto',
            gap: '4px 8px',
            position: 'relative',
            width: 28 + 8 + gridW,
            minWidth: 28 + 8 + gridW,
            maxWidth: 'none',
          }}>
            <div />
            <div style={{ position: 'relative', height: 14 }}>
              {view.monthLabels.map(({ col, label }) => (
                <span
                  key={`${col}-${label}`}
                  style={{
                    position: 'absolute',
                    left: col * (CELL + GAP),
                    fontSize: '0.65rem',
                    color: 'var(--text2, var(--color-text-muted))',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {label}
                </span>
              ))}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateRows: `repeat(7, ${CELL}px)`,
              rowGap: GAP,
              fontSize: '0.62rem',
              color: 'var(--text2, var(--color-text-muted))',
              fontFamily: 'var(--font-mono)',
            }}>
              {WEEKDAYS.map((w, i) => (
                <span key={w} style={{
                  lineHeight: `${CELL}px`,
                  textAlign: 'right',
                  visibility: VISIBLE_WEEKDAY_ROWS.has(i) ? 'visible' : 'hidden',
                }}>
                  {w}
                </span>
              ))}
            </div>

            <div
              role="grid"
              aria-label={ariaLabel}
              aria-describedby={instructionsId}
              aria-readonly="true"
              onMouseOver={handleMouseOver}
              onMouseOut={handleMouseOut}
              onFocus={handleFocus}
              onBlur={() => setHasFocus(false)}
              onKeyDown={handleKeyDown}
              style={{
                display: 'grid',
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                rowGap: GAP,
              }}
            >
              {WEEKDAYS.map((weekday, ri) => (
                <div key={weekday} role="row" style={rowStyle}>
                  {view.cols.map((week, ci) => {
                    const cell = week[ri]
                    if (!cell) return <div key={ci} role="gridcell" />
                    const level = cell.level ?? 0
                    return (
                      <HeatmapCell
                        key={ci}
                        ci={ci}
                        ri={ri}
                        cell={cell}
                        levelBg={LEVEL_BG[level]}
                        tabIndex={tabCell.col === ci && tabCell.row === ri ? 0 : -1}
                        isHighlighted={(tooltip?.col === ci && tooltip.row === ri)
                          || (hasFocus && activeCell?.col === ci && activeCell.row === ri)}
                        isLatest={ci === view.cols.length - 1 && level > 0}
                        reduceMotion={reduceMotion}
                        unitLabel={unit(cell.count)}
                      />
                    )
                  })}
                </div>
              ))}
            </div>

            {tooltip && (
              <HeatmapTooltip
                {...tooltip}
                scrollportRef={scrollportRef}
                unitLabel={unit(tooltip.day.count)}
              />
            )}
          </div>
        </div>
      )}

      {view && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: 14, flexWrap: 'wrap', gap: 10,
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            fontSize: '0.68rem', color: 'var(--text2, var(--color-text-muted))',
            fontFamily: 'var(--font-mono)',
          }}>
            <span>Less</span>
            {LEVEL_BG.map((bg, i) => (
              <span
                key={i}
                aria-hidden
                style={{
                  width: CELL, height: CELL, borderRadius: RADIUS,
                  background: bg,
                  border: '1px solid color-mix(in srgb, var(--text2, #888) 10%, transparent)',
                  display: 'inline-block',
                }}
              />
            ))}
            <span>More</span>
          </div>

          <div style={{
            display: 'flex', gap: 14,
            fontSize: '0.7rem',
            color: 'var(--text2, var(--color-text-muted))',
            fontFamily: 'var(--font-mono)',
            flexWrap: 'wrap',
          }}>
            <Stat label="Current streak" value={`${view.current}d`} />
            <Stat label="Longest streak" value={`${view.longest}d`} />
            <Stat label="Best day" value={`${view.best.count}`} />
          </div>
        </div>
      )}

      <style>{`
        @keyframes heatmap-shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  )
}

function HeatmapTooltip({ col, row, day, scrollportRef, unitLabel }) {
  const tooltipRef = useRef(null)

  useLayoutEffect(() => {
    const scrollport = scrollportRef.current
    const tooltip = tooltipRef.current
    const cell = scrollport.querySelector(`[data-col="${col}"][data-row="${row}"]`)
    if (!cell) return

    function positionTooltip() {
      tooltip.style.maxWidth = `${scrollport.clientWidth}px`
      const bounds = scrollport.getBoundingClientRect()
      const anchor = cell.getBoundingClientRect()
      const { width, height } = tooltip.getBoundingClientRect()
      const gap = 8
      const centered = anchor.left - bounds.left + (anchor.width - width) / 2
      const above = anchor.top - bounds.top - height - gap
      const below = anchor.bottom - bounds.top + gap
      const left = Math.max(0, Math.min(centered, scrollport.clientWidth - width))
      const top = Math.max(0, Math.min(above >= 0 ? above : below, scrollport.clientHeight - height))
      tooltip.style.left = `${scrollport.scrollLeft + left}px`
      tooltip.style.top = `${top}px`
    }

    positionTooltip()
    scrollport.addEventListener('scroll', positionTooltip, { passive: true })
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(positionTooltip) : null
    observer?.observe(scrollport)
    observer?.observe(tooltip)
    return () => {
      scrollport.removeEventListener('scroll', positionTooltip)
      observer?.disconnect()
    }
  }, [col, row, scrollportRef])

  return (
    <div
      ref={tooltipRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        pointerEvents: 'none',
        width: 'max-content',
        overflowWrap: 'anywhere',
        background: 'var(--color-bg, #0e0e1a)',
        border: '1px solid var(--border, var(--color-border))',
        borderRadius: 6,
        padding: '6px 9px',
        fontSize: '0.72rem',
        color: 'var(--text, var(--color-text))',
        zIndex: 5,
        boxShadow: '0 4px 18px rgba(0,0,0,0.35)',
      }}
    >
      <strong style={{ color: 'var(--heatmap-accent, var(--color-accent))', fontFamily: 'var(--font-mono)' }}>
        {day.count}
      </strong>{' '}
      {unitLabel}
      <span style={{ color: 'var(--text2, var(--color-text-muted))' }}>
        {' '}· {day.formattedDate}
      </span>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 4 }}>
      <span>{label}</span>
      <strong style={{ color: 'var(--heatmap-accent, var(--color-accent))', fontFamily: 'var(--font-mono)' }}>{value}</strong>
    </span>
  )
}

const HeatmapCell = memo(function HeatmapCell({ ci, ri, cell, levelBg, tabIndex, isHighlighted, isLatest, reduceMotion, unitLabel }) {
  return (
    <motion.div
      tabIndex={tabIndex}
      role="gridcell"
      aria-label={`${cell.count} ${unitLabel} on ${cell.formattedDate}`}
      className={isLatest && !reduceMotion ? 'heatmap-cell--latest' : undefined}
      data-col={ci}
      data-row={ri}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.25, delay: Math.min(0.6, ci * 0.005) }}
      style={{
        width: CELL,
        height: CELL,
        borderRadius: RADIUS,
        background: levelBg,
        outline: 'none',
        border: isHighlighted
          ? '1px solid var(--heatmap-accent, var(--color-accent))'
          : '1px solid transparent',
        boxShadow: isHighlighted
          ? '0 0 0 2px color-mix(in srgb, var(--heatmap-accent, var(--color-accent)) 35%, transparent)'
          : 'none',
        cursor: 'pointer',
        transition: 'border-color 0.12s ease, box-shadow 0.12s ease',
      }}
    />
  )
})