import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ExternalLink, Lock, FlaskConical, ChevronDown } from 'lucide-react'
import SEO from '../components/SEO'
import CountValue from '../components/CountValue'
import TechnicalArchitectureMap from '../components/TechnicalArchitectureMap'
import AgentForgeTopology from '../components/AgentForgeTopology'
import Tag from '../components/Tag'
import { technicalCaseStudies } from '../data'
import { sourcefulCaseStudy } from '../data/projects'

/* ─── Shared style fragments ────────────────────────────── */
const sectionLabel = {
  fontSize: '0.68rem',
  fontWeight: 'var(--font-weight-bold)',
  textTransform: 'uppercase',
  letterSpacing: '0.12em',
  color: 'var(--color-accent)',
  marginBottom: '0.85rem',
  margin: 0,
}

const cardBorder = {
  border: '1px solid var(--color-border)',
  borderRadius: 12,
  background: 'var(--color-surface)',
}

const backLinkStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  fontSize: '0.82rem',
  fontWeight: 500,
  color: 'var(--color-text-muted)',
  textDecoration: 'none',
  transition: 'color 0.15s',
}

/* ─── Badge palette ─────────────────────────────────────── */
const badgeColors = {
  Production: {
    bg: 'color-mix(in srgb, var(--color-accent) 12%, transparent)',
    border: 'color-mix(in srgb, var(--color-accent) 30%, transparent)',
  },
  Research: {
    bg: 'color-mix(in srgb, var(--color-accent) 9%, transparent)',
    border: 'color-mix(in srgb, var(--color-accent) 24%, transparent)',
  },
}

/* ─── Collapsible section ──────────────────────────────── */
function CollapsibleSection({ label, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen)
  const reduceMotion = useReducedMotion()
  return (
    <div style={{ marginBottom: '2rem' }}>
      <button
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          ...sectionLabel,
          marginBottom: open ? '0.85rem' : 0,
        }}
      >
        {label}
        <ChevronDown
          size={14}
          style={{
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.18s ease',
            color: 'var(--color-accent)',
          }}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            style={{ overflow: 'hidden' }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─── Not Found ─────────────────────────────────────────── */
function NotFound() {
  return (
    <section className="mvp2-page">
      <SEO
        title="Case study not found | Himanshu Nakrani"
        description="The case study you're looking for may have been moved or doesn't have a deep-dive page yet."
        noindex
      />
      <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <p style={{
          fontSize: '0.72rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-text-subtle)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          marginBottom: '0.75rem',
        }}>
          Case Study Not Found
        </p>
        <h1 style={{
          fontSize: 'var(--text-2xl)',
          fontWeight: 700,
          color: 'var(--color-text)',
          marginBottom: '1rem',
        }}>
          This project doesn't exist
        </h1>
        <p style={{
          fontSize: '0.9rem',
          color: 'var(--color-text-muted)',
          lineHeight: 1.7,
          maxWidth: 420,
          margin: '0 auto 1.5rem',
        }}>
          The case study you're looking for may have been moved or doesn't have a deep-dive page yet.
        </p>
        <Link
          to="/projects"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--color-accent)',
            textDecoration: 'none',
          }}
        >
          <ArrowLeft size={15} /> Back to Projects
        </Link>
      </div>
    </section>
  )
}

/* ─── Page ──────────────────────────────────────────────── */
export default function ProjectDeepDivePage() {
  const { slug } = useParams()
  const study = slug === sourcefulCaseStudy.slug ? sourcefulCaseStudy : technicalCaseStudies.find(s => s.slug === slug)

  if (!study) return <NotFound />

  return <ProjectDeepDiveContent study={study} />
}

function ProjectDeepDiveContent({ study }) {
  const reduceMotion = useReducedMotion()
  const [activeStage, setActiveStage] = useState(study.architecture?.[0]?.id || null)
  const demoPath = study.demoModuleId && `/lab?module=${encodeURIComponent(study.demoModuleId)}`

  // Single page-level reveal — no per-block stagger
  const pageReveal = reduceMotion
    ? { initial: false, animate: { opacity: 1, y: 0 } }
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } }

  const bc = badgeColors[study.status] || badgeColors.Production

  return (
    <motion.section className="mvp2-page editorial-page" {...pageReveal}>
      <SEO
        title={`${study.title} — Case Study | Himanshu Nakrani`}
        description={study.summary}
      />

      {/* ── Back link ────────────────────────────────────── */}
      <div style={{ marginBottom: '2rem' }}>
        <Link to="/projects" style={backLinkStyle}>
          <ArrowLeft size={15} /> Back to Projects
        </Link>
      </div>

      {/* ── Hero summary ─────────────────────────────────── */}
      <header className="article-hero">
        {/* Badges */}
        <div className="editorial-chip-list" style={{ marginBottom: '1rem' }}>
          <span className="editorial-chip">{study.type}</span>
          <span className="editorial-chip editorial-chip--status" style={{ background: bc.bg, borderColor: bc.border }}>{study.status}</span>
        </div>

        <h1 className="article-title">{study.title}</h1>

        <p className="article-summary">{study.summary}</p>

        {/* Metadata row */}
        <div className="editorial-meta-line" style={{ marginTop: '1.25rem' }}>
          {study.organization && (
            <span><strong style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Org</strong> {study.organization}</span>
          )}
          {study.role && (
            <span><strong style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Role</strong> {study.role}</span>
          )}
          {study.timeline && (
            <span><strong style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Timeline</strong> {study.timeline}</span>
          )}
        </div>
      </header>

      {/* ── Metrics strip ────────────────────────────────── */}
      {study.metrics && study.metrics.length > 0 && (
        <div
          style={{
            display: 'grid',
            gap: '0.65rem',
            marginBottom: '2.5rem',
          }}
          className="pddp-metrics-grid"
        >
          {study.metrics.map((m) => {
            const metricValue = String(m.value)
            const isLongMetric = metricValue.length > 8
            const metricParts = isLongMetric ? metricValue.split(' / ') : [metricValue]
            return (
              <div
                key={m.label}
                className="editorial-card"
                style={{ padding: '1rem 1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}
              >
                <span className={`pddp-metric-value${isLongMetric ? ' pddp-metric-value--long' : ''}`}>
                  {metricParts.map((part, index) => (
                    <span key={part} className="pddp-metric-value__line">
                      {index > 0 && <span className="pddp-metric-value__slash">/</span>}
                      {part && <CountValue value={part} />}
                    </span>
                  ))}
                </span>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 500,
                  color: 'var(--color-text-subtle)',
                  letterSpacing: '0.03em',
                  lineHeight: 1.3,
                }}>
                  {m.label}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* ── System Brief (Problem + Constraints — 2 col) ── */}
      {(study.problem || (study.constraints && study.constraints.length > 0)) && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: study.constraints?.length ? '1fr 1fr' : '1fr',
            gap: '1.25rem',
          }}
          className="pddp-brief-grid article-block section-hairline"
        >
          {study.problem && (
            <div>
              <p style={sectionLabel}>Problem</p>
              <p style={{
                fontSize: '0.88rem',
                color: 'var(--color-text-muted)',
                lineHeight: 1.75,
                marginTop: '0.85rem',
                padding: '1rem 1.25rem',
                background: 'color-mix(in srgb, var(--color-accent) 5%, var(--color-bg))',
                borderLeft: '3px solid var(--color-accent)',
                borderRadius: '0 10px 10px 0',
              }}>
                {study.problem}
              </p>
            </div>
          )}

          {study.constraints && study.constraints.length > 0 && (
            <div>
              <p style={sectionLabel}>Constraints</p>
              <ul style={{
                listStyle: 'none',
                margin: 0,
                marginTop: '0.85rem',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}>
                {study.constraints.map((c, i) => (
                  <li key={i} style={{
                    display: 'flex',
                    gap: 10,
                    alignItems: 'flex-start',
                    fontSize: '0.84rem',
                    color: 'var(--color-text-muted)',
                    lineHeight: 1.55,
                    padding: '0.3rem 0.5rem',
                    borderRadius: 6,
                    background: i % 2 === 0
                      ? 'color-mix(in srgb, var(--color-surface-raised) 70%, transparent)'
                      : 'transparent',
                  }}>
                    <span style={{
                      flexShrink: 0,
                      marginTop: '0.5em',
                      width: 5,
                      height: 5,
                      borderRadius: '50%',
                      background: 'var(--color-accent)',
                    }} />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* ── Architecture map ─────────────────────────────── */}
      {study.slug === 'agent-forge' ? (
        <div className="article-block section-hairline">
          <AgentForgeTopology />
        </div>
      ) : study.architecture && study.architecture.length > 0 ? (
        <div className="article-block section-hairline">
          <p style={{ ...sectionLabel, marginBottom: '0.85rem' }}>Architecture</p>
          <TechnicalArchitectureMap
            stages={study.architecture}
            activeStage={activeStage}
            onStageChange={setActiveStage}
            variant="pipeline"
          />
        </div>
      ) : null}

      {/* ── Implementation Notes (collapsible) ───────────── */}
      {study.implementationNotes && study.implementationNotes.length > 0 && (
        <CollapsibleSection label="Implementation Notes" defaultOpen={false}>
          <ul style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
          }}>
            {study.implementationNotes.map((note, i) => (
              <li key={i} style={{
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
                fontSize: '0.84rem',
                color: 'var(--color-text-muted)',
                lineHeight: 1.55,
                padding: '0.3rem 0.5rem',
                borderRadius: 6,
                background: i % 2 === 0
                  ? 'color-mix(in srgb, var(--color-surface-raised) 70%, transparent)'
                  : 'transparent',
              }}>
                <span style={{
                  flexShrink: 0,
                  marginTop: '0.5em',
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: 'var(--color-accent)',
                }} />
                {note}
              </li>
            ))}
          </ul>
        </CollapsibleSection>
      )}

      {/* ── Tradeoffs (collapsible) ──────────────────────── */}
      {study.tradeoffs && study.tradeoffs.length > 0 && (
        <CollapsibleSection label="Tradeoffs" defaultOpen={true}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}>
            {study.tradeoffs.map((t, i) => (
              <div key={i} style={{
                ...cardBorder,
                borderRadius: 10,
                padding: '0.85rem 1.1rem',
              }}>
                <p style={{
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  color: 'var(--color-text)',
                  marginBottom: '0.5rem',
                }}>
                  {t.decision}
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.6, margin: 0 }}>
                    <span style={{ fontWeight: 600, color: '#16a34a', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.04em', marginRight: 6 }}>Upside:</span>
                    {t.pro}
                  </p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.6, margin: 0 }}>
                    <span style={{ fontWeight: 600, color: '#d97706', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.04em', marginRight: 6 }}>Trade-off:</span>
                    {t.con}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CollapsibleSection>
      )}

      {/* ── Impact ───────────────────────────────────────── */}
      {study.impact && (
        <div className="article-block section-hairline">
          <p style={sectionLabel}>Impact</p>
          <div style={{
            marginTop: '0.85rem',
            padding: '1.15rem 1.35rem',
            background: 'color-mix(in srgb, var(--color-accent) 5%, var(--color-surface))',
            borderLeft: '4px solid var(--color-accent)',
            borderRadius: '0 12px 12px 0',
            border: '1px solid var(--color-border)',
            borderLeftWidth: 4,
            borderLeftColor: 'var(--color-accent)',
          }}>
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--color-text)',
              lineHeight: 1.75,
              margin: 0,
              fontWeight: 500,
            }}>
              {study.impact}
            </p>
          </div>
        </div>
      )}

      {/* ── Ownership + Stack (compact row) ──────────────── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: study.ownership ? '1fr 1fr' : '1fr',
        gap: '1.25rem',
      }} className="pddp-brief-grid article-block section-hairline">
        {study.ownership && (
          <div>
            <p style={sectionLabel}>Ownership</p>
            <p style={{
              fontSize: '0.86rem',
              color: 'var(--color-text-muted)',
              lineHeight: 1.7,
              marginTop: '0.85rem',
            }}>
              {study.ownership}
            </p>
          </div>
        )}
        {study.stack && study.stack.length > 0 && (
          <div>
            <p style={sectionLabel}>Tech Stack</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: '0.85rem' }}>
              {study.stack.map(t => <Tag key={t}>{t}</Tag>)}
            </div>
          </div>
        )}
      </div>

      {/* ── Lab CTA ──────────────────────────────────────── */}
      {demoPath && (
        <div style={{ marginBottom: '2.5rem' }}>
          <Link
            to={demoPath}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '1.1rem 1.35rem',
              ...cardBorder,
              borderRadius: 14,
              textDecoration: 'none',
              transition: 'border-color 0.15s, box-shadow 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'color-mix(in srgb, var(--color-accent) 40%, var(--color-border))'
              e.currentTarget.style.boxShadow = 'var(--shadow-sm)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'var(--color-border)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'color-mix(in srgb, var(--color-accent) 12%, transparent)',
              border: '1px solid color-mix(in srgb, var(--color-accent) 25%, transparent)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <FlaskConical size={16} color="var(--color-accent)" />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--color-text)', margin: 0, lineHeight: 1.3 }}>
                See interactive demo in the Lab
              </p>
              <p style={{ fontSize: '0.76rem', color: 'var(--color-text-subtle)', margin: 0, marginTop: 2 }}>
                Deterministic walkthrough of this system's execution path
              </p>
            </div>
            <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', color: 'var(--color-accent)', fontWeight: 500, flexShrink: 0 }}>
              Open Lab
            </span>
          </Link>
        </div>
      )}

      {/* ── External links ───────────────────────────────── */}
      {study.links && Object.keys(study.links).length > 0 ? (
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
          {Object.entries(study.links).map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                fontSize: '0.82rem', fontWeight: 500, color: 'var(--color-accent)', textDecoration: 'none',
              }}
            >
              <ExternalLink size={13} /> {label}
            </a>
          ))}
        </div>
      ) : (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 5,
          fontSize: '0.78rem', color: 'var(--color-text-subtle)',
          fontFamily: 'var(--font-mono)', marginBottom: '2.5rem', opacity: 0.6,
        }}>
          <Lock size={12} /> Internal / proprietary system
        </div>
      )}

      {/* ── End-of-page CTA (keep the hire path alive) ───── */}
      <div style={{ paddingTop: '1.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <a href="mailto:himanshunakrani0@gmail.com" className="btn btn--primary">
          Start a conversation
        </a>
        <Link to="/projects" className="btn btn--ghost">
          <ArrowLeft size={15} aria-hidden="true" /> Back to projects
        </Link>
        {demoPath && (
          <Link to={demoPath} className="btn btn--ghost">
            <FlaskConical size={15} aria-hidden="true" /> Open Lab
          </Link>
        )}
      </div>

      {/* ── Responsive ───────────────────────────────────── */}
      <style>{`
        .pddp-metric-value {
          color: var(--color-accent);
          font-family: var(--font-mono);
          font-feature-settings: "tnum" 1;
          font-size: min(clamp(2rem, 4.5vw, var(--text-stat)), 21cqi);
          font-weight: var(--font-weight-bold);
          letter-spacing: 0;
          line-height: 0.95;
        }

        .pddp-metric-value--long {
          display: flex;
          flex-direction: column;
          gap: 0.18em;
          --metric-value-size: clamp(1.25rem, 2.1vw, 2rem);
          font-size: min(var(--metric-value-size), max(1rem, 15cqi));
          line-height: 1.08;
          overflow-wrap: anywhere;
        }

        .pddp-metric-value__line {
          display: block;
        }

        .pddp-metric-value:not(.pddp-metric-value--long) .pddp-metric-value__line {
          white-space: nowrap;
        }

        .pddp-metric-value__slash {
          display: inline-block;
          margin-right: 0.25em;
          color: var(--color-text-subtle);
        }

        @media (max-width: 640px) {
          .pddp-metric-value--long {
            --metric-value-size: clamp(1.05rem, 5.2vw, 1.45rem);
          }

          .pddp-metrics-grid {
            gap: 0.75rem !important;
          }
          .pddp-metrics-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .pddp-brief-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </motion.section>
  )
}
