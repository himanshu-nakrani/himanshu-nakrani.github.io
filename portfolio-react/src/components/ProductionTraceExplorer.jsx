import { useRef, useState, useMemo, useSyncExternalStore } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { productionTraceStages } from '../data/lab'
import { getNextTabIndex } from '../lib/tablist'
import AnimatedBeam from './ui/AnimatedBeam'

const verticalLayoutQuery = '(max-width: 640px)'

function subscribeToVerticalLayout(onChange) {
  const media = window.matchMedia(verticalLayoutQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const getVerticalLayout = () => window.matchMedia(verticalLayoutQuery).matches
const getServerLayout = () => false

export default function ProductionTraceExplorer() {
  const [active, setActive] = useState(productionTraceStages[0].id)
  const reduceMotion = useReducedMotion()
  const isVertical = useSyncExternalStore(subscribeToVerticalLayout, getVerticalLayout, getServerLayout)
  const orientation = isVertical ? 'vertical' : 'horizontal'

  const stagesContainerRef = useRef(null)
  const stageRefs = useMemo(
    () => productionTraceStages.map(() => ({ current: null })),
    [],
  )

  const handleTabKeyDown = (event, index) => {
    const nextIndex = getNextTabIndex(event, index, productionTraceStages.length, orientation)
    if (nextIndex === null) return
    setActive(productionTraceStages[nextIndex].id)
    stageRefs[nextIndex].current?.focus()
  }

  return (
    <div className="trace-explorer">

      {/* Summary: legacy vs optimized */}
      <div className="trace-summary">
        <div className="trace-summary__comparison">
          <span className="trace-summary__lbl">Legacy</span>
          <span className="trace-summary__legacy-val">25–30 s</span>
          <ChevronRight size={13} className="trace-summary__chevron" aria-hidden="true" />
          <span className="trace-summary__lbl">Optimized</span>
          <span className="trace-summary__opt-val">6–8 s</span>
        </div>
        <span className="trace-summary__badge">75% avg latency cut</span>
      </div>

      {/* Stage pipeline */}
      <div
        ref={stagesContainerRef}
        className="trace-stages"
        role="tablist"
        aria-label="Alpha Copilot pipeline stages"
        aria-orientation={orientation}
        style={{ position: 'relative' }}
      >
        {productionTraceStages.map((stage, i) => {
          const isActive = active === stage.id
          return (
          <div key={stage.id} style={{ display: 'contents' }}>
            <button
              ref={(el) => { stageRefs[i].current = el }}
              role="tab"
              id={`trace-tab-${stage.id}`}
              aria-selected={isActive}
              aria-controls={`trace-panel-${stage.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`trace-stage${isActive ? ' is-active' : ''}`}
              onClick={() => setActive(stage.id)}
              onKeyDown={(event) => handleTabKeyDown(event, i)}
              style={{ position: 'relative', zIndex: 1 }}
            >
              <span className="trace-stage__idx">{String(i + 1).padStart(2, '0')}</span>
              <span className="trace-stage__label">{stage.label}</span>
              <span className="trace-stage__time">{stage.optimizedMs}</span>
            </button>
            {i < productionTraceStages.length - 1 && (
              <div
                className="trace-connector"
                aria-hidden="true"
                style={{ visibility: 'hidden' }}
              />
            )}
          </div>
        )})}
        {productionTraceStages.map((stage, i) => {
          if (i === productionTraceStages.length - 1) return null
          return (
            <AnimatedBeam
              key={`beam-${stage.id}`}
              containerRef={stagesContainerRef}
              fromRef={stageRefs[i]}
              toRef={stageRefs[i + 1]}
              fromAnchor="right"
              toAnchor="left"
              duration={2.6}
              delay={i * 0.35}
            />
          )
        })}
      </div>

      {/* Detail panel */}
      {productionTraceStages.map(stage => {
        const isActive = stage.id === active
        return (
          <div
            key={stage.id}
            id={`trace-panel-${stage.id}`}
            role="tabpanel"
            aria-labelledby={`trace-tab-${stage.id}`}
            className="trace-detail"
            hidden={!isActive}
            tabIndex={isActive ? 0 : -1}
          >
            {isActive && (
              <motion.div
                initial={reduceMotion ? {} : { opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="trace-detail__header">
                  <span className="trace-detail__name">{stage.label}</span>
                  <span className="trace-detail__latencies">
                    <span className="trace-detail__legacy-t">{stage.legacyMs}</span>
                    <ChevronRight size={11} aria-hidden="true" />
                    <span className="trace-detail__opt-t">{stage.optimizedMs}</span>
                  </span>
                </div>
                <p className="trace-detail__purpose">{stage.purpose}</p>
                <p className="trace-detail__opt-note">
                  <strong>Key optimization:</strong> {stage.optimization}
                </p>
                <pre className="trace-detail__code"><code>{stage.snippet}</code></pre>
              </motion.div>
            )}
          </div>
        )
      })}

    </div>
  )
}
