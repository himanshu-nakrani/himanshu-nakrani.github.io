// Command Palette - custom implementation (React + framer-motion only)
import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, User, Briefcase, Code2, FolderGit2, BookOpen,
  ExternalLink, Github, Linkedin, Mail, Sun,
  Search, CornerDownLeft, X,
  FlaskConical, Activity, FileText
} from 'lucide-react'
import { projects } from '../data/projects'
import { skills } from '../data/skills'
import { shouldHandleCommandPaletteShortcut } from '../lib/commandPaletteShortcut'
import { getProjectPath } from '../lib/projectLinks'
import { RESUME_URL } from '../lib/site'

/**
 * CommandPalette — lightweight command palette built with React + framer-motion
 * No external dependencies required. Supports fuzzy search, keyboard navigation.
 */

const pages = [
  { id: 'home', name: 'Home', icon: Home, path: '/', keywords: 'start main home' },
  { id: 'experience', name: 'Experience', icon: Briefcase, path: '/experience', keywords: 'work jobs career' },
  { id: 'skills', name: 'Skills', icon: Code2, path: '/skills', keywords: 'tech stack languages' },
  { id: 'projects', name: 'Projects', icon: FolderGit2, path: '/projects', keywords: 'portfolio work apps' },
  { id: 'research', name: 'Research', icon: BookOpen, path: '/research', keywords: 'papers publications' },
  { id: 'lab', name: 'Demo Lab', icon: FlaskConical, path: '/lab', keywords: 'lab demo interactive trace agent retrieval' },
  { id: 'profiles', name: 'Profiles', icon: User, path: '/profiles', keywords: 'social links contact' },
]

const deepDivePages = [
  { id: 'alpha-copilot', name: 'Alpha Copilot Deep Dive', icon: Activity, path: '/projects/alpha-copilot', keywords: 'alpha copilot text-to-sql case study production' },
  { id: 'agent-forge', name: 'Agent Forge Deep Dive', icon: Activity, path: '/projects/agent-forge', keywords: 'agent forge builder case study production' },
  { id: 'fund-rag', name: 'Prospectus RAG Deep Dive', icon: Activity, path: '/projects/fund-prospectus-rag', keywords: 'fund prospectus rag retrieval case study production' },
  { id: 'llama-reasoning', name: 'LLaMA Reasoning Research', icon: FileText, path: '/research/llama-3b-reasoning', keywords: 'llama reasoning fine-tuning qlora research' },
  { id: 'tinymath', name: 'TinyMathReason Research', icon: FileText, path: '/research/tinymathreason-1b', keywords: 'tinymathreason pretraining tpu research' },
]

const quickActions = [
  { id: 'github', name: 'Open GitHub', icon: Github, url: 'https://github.com/himanshu-nakrani', external: true },
  { id: 'linkedin', name: 'Open LinkedIn', icon: Linkedin, url: 'https://linkedin.com/in/himanshu-nakrani', external: true },
  { id: 'email', name: 'Send Email', icon: Mail, url: 'mailto:himanshunakrani0@gmail.com', external: true },
  { id: 'resume', name: 'View Resume', icon: FileText, url: RESUME_URL, external: true },
]

const STATIC_COMMAND_ITEMS = [
  ...pages.map((page) => ({
    id: `page-${page.id}`,
    type: 'page',
    name: page.name,
    icon: page.icon,
    keywords: `${page.name} ${page.keywords}`.toLowerCase(),
    path: page.path,
    actionType: 'navigate',
    actionValue: page.path,
  })),
  ...deepDivePages.map((page) => ({
    id: `deepdive-${page.id}`,
    type: 'page',
    name: page.name,
    icon: page.icon,
    keywords: `${page.name} ${page.keywords}`.toLowerCase(),
    path: page.path,
    actionType: 'navigate',
    actionValue: page.path,
  })),
  ...projects.slice(0, 5).map((p) => ({
    id: `project-${p.id || p.title}`,
    type: 'project',
    name: p.title,
    badge: p.badge,
    icon: FolderGit2,
    keywords: `${p.title} ${p.tags?.join(' ') || ''} ${p.desc || ''}`.toLowerCase(),
    actionType: 'navigate',
    actionValue: getProjectPath(p.title),
  })),
  ...skills.slice(0, 4).map((cat) => ({
    id: `skill-${cat.label}`,
    type: 'skill',
    name: cat.label,
    count: cat.items?.length || 0,
    icon: Code2,
    keywords: `${cat.label} ${cat.items?.join(' ') || ''}`.toLowerCase(),
    actionType: 'navigate',
    actionValue: '/skills',
  })),
  ...quickActions.map((action) => ({
    id: `action-${action.id}`,
    type: 'action',
    name: action.name,
    icon: action.icon,
    external: true,
    keywords: action.name.toLowerCase(),
    actionType: 'open',
    actionValue: action.url,
  })),
  {
    id: 'action-theme',
    type: 'action',
    name: 'Toggle Theme',
    icon: Sun,
    keywords: 'toggle theme dark light mode',
    actionType: 'theme',
  },
]

export default function CommandPalette({ toggleTheme, initiallyOpen = false }) {
  const [open, setOpen] = useState(initiallyOpen)
  const [search, setSearch] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const clearSearch = () => {
    setSearch('')
    setSelectedIndex(0)
    requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
  }



  // Filter and group by type, creating a flattened array of items in the exact render order
  // to enable O(1) lookup during delegated events via data-index.
  // Combines filtering, groupedItems, and renderedItems computations into a single useMemo
  // to reduce React hook overhead, dependency array checking, and multiple render passes.
  const { filteredItems, groupedItems, renderedItems } = useMemo(() => {
    const groups = { page: [], project: [], skill: [], action: [] }
    const currentFiltered = []

    // ⚡ Bolt Optimization: Combine filtering and grouping into a single-pass loop.
    // This eliminates intermediate array allocations and reduces garbage collection
    // overhead during rapid typing.
    const query = search.trim().toLowerCase()

    for (const item of STATIC_COMMAND_ITEMS) {
      if (!query || item.keywords.includes(query)) {
        currentFiltered.push(item)
        if (groups[item.type]) {
          groups[item.type].push(item)
        }
      }
    }

    const flattened = [
      ...groups.page,
      ...groups.project,
      ...groups.skill,
      ...groups.action
    ]

    return { filteredItems: currentFiltered, groupedItems: groups, renderedItems: flattened }
  }, [search])

  const groupLabels = { page: 'Navigation', project: 'Projects', skill: 'Skills', action: 'Quick Actions' }

  // Memoized event handlers for delegation
  const handleListMouseOver = useCallback((e) => {
    const itemEl = e.target.closest('[data-index]')
    if (itemEl) {
      const idx = parseInt(itemEl.getAttribute('data-index'), 10)
      if (!isNaN(idx)) {
        setSelectedIndex(idx)
      }
    }
  }, [])

  const executeAction = useCallback((item) => {
    if (item.actionType === 'navigate') {
      navigate(item.actionValue)
    } else if (item.actionType === 'open') {
      try {
        const url = new URL(item.actionValue, window.location.origin)
        if (['http:', 'https:', 'mailto:'].includes(url.protocol)) {
          window.open(url.href, '_blank', 'noopener,noreferrer')
        }
      } catch {
        // Ignore malformed action URLs.
      }
    } else if (item.actionType === 'theme') {
      toggleTheme()
    }
    setOpen(false)
  }, [navigate, toggleTheme])

  const handleListClick = useCallback((e) => {
    const itemEl = e.target.closest('[data-index]')
    if (itemEl) {
      const idx = parseInt(itemEl.getAttribute('data-index'), 10)
      if (!isNaN(idx)) {
        const item = renderedItems[idx]
        if (item) {
          executeAction(item)
        }
      }
    }
  }, [renderedItems, executeAction])

  // Keyboard shortcut to open
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (shouldHandleCommandPaletteShortcut(e)) {
        setOpen((prev) => !prev)
      }
    }
    const handleOpenEvent = () => setOpen(true)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('open-command-palette', handleOpenEvent)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('open-command-palette', handleOpenEvent)
    }
  }, [])

  // Reset search when closed
  useEffect(() => {
    if (!open) {
      setSearch('')
      setSelectedIndex(0)
    }
  }, [open])

  // Dialog focus management, Escape handling, focus restoration, and scroll lock
  const dialogRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    previousFocusRef.current = document.activeElement
    inputRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const getFocusable = () => Array.from(
      dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      ) || []
    )

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const focusable = getFocusable()
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previousFocusRef.current?.focus?.()
    }
  }, [open])

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.min(prev + 1, filteredItems.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => Math.max(prev - 1, 0))
      } else if (e.key === 'Enter' && e.target === inputRef.current) {
        e.preventDefault()
        if (e.repeat) return
        const item = filteredItems[selectedIndex]
        if (item) {
          executeAction(item)
        }
      }
    },
    [filteredItems, selectedIndex, executeAction]
  )

  // Scroll selected into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  let globalIndex = -1

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={() => setOpen(false)}
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(10, 25, 47, 0.75)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              zIndex: 9998,
            }}
          />

          {/* Dialog */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            ref={dialogRef}
            initial={{ opacity: 0, scale: 0.96, y: -10, x: '-50%' }}
            animate={{ opacity: 1, scale: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, scale: 0.96, y: -10, x: '-50%' }}
            transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
            onKeyDown={handleKeyDown}
            style={{
              position: 'fixed',
              top: '18%',
              left: '50%',
              width: 'min(90vw, 520px)',
              maxHeight: '65vh',
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 16,
              boxShadow: '0 24px 48px rgba(0,0,0,0.4)',
              overflow: 'hidden',
              zIndex: 9999,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Search */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '14px 18px',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <Search size={17} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                aria-label="Search command palette"
                placeholder="Search pages, projects, skills..."
                maxLength={100}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  // ⚡ Bolt Optimization: Batch setSelectedIndex(0) with setSearch in the event handler
                  // instead of using a dependent useEffect. This prevents cascading double-renders
                  // during rapid typing, halving the React render overhead per keystroke.
                  setSelectedIndex(0)
                }}
                role="combobox"
                aria-controls="cmd-listbox"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-haspopup="listbox"
                aria-activedescendant={renderedItems[selectedIndex] ? `cmd-item-${selectedIndex}` : undefined}
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.95rem',
                  color: 'var(--color-text)',
                  fontFamily: 'inherit',
                }}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  title="Clear search"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={clearSearch}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--color-text-muted)',
                    cursor: 'pointer',
                    padding: 4,
                    borderRadius: 6,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-text)'
                    e.currentTarget.style.background = 'var(--color-surface-raised)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-muted)'
                    e.currentTarget.style.background = 'transparent'
                  }}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              )}
              <kbd
                style={{
                  padding: '4px 8px',
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 6,
                  fontSize: '0.65rem',
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-text-muted)',
                }}
              >
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div
              id="cmd-listbox"
              role="listbox"
              ref={listRef}
              style={{ flex: 1, overflowY: 'auto', padding: 8 }}
              onClick={handleListClick}
              onMouseOver={handleListMouseOver}
            >
              {filteredItems.length === 0 ? (
                <div style={{ padding: '40px 16px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                  <p style={{ margin: 0, maxWidth: '100%', overflowWrap: 'anywhere', color: 'var(--color-text)', fontWeight: 500 }}>No results found for "{search}"</p>
                  <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Try adjusting your search or clear it to see all options.</p>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={clearSearch}
                    className="btn btn--ghost"
                    style={{
                      marginTop: '0.75rem',
                      padding: '0.4rem 0.8rem',
                      fontSize: '0.8rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                Object.entries(groupedItems).map(([type, items], groupIndex, arr) => {
                  if (items.length === 0) return null
                  const isLastGroup = groupIndex === arr.length - 1
                  return (
                    <div key={type} role="group" aria-label={groupLabels[type]} style={{ marginBottom: isLastGroup ? 0 : 10 }}>
                      <div
                        aria-hidden="true"
                        style={{
                          padding: '6px 10px 3px',
                          fontSize: '0.62rem',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          color: 'var(--color-text-subtle)',
                          fontFamily: 'var(--font-mono)',
                        }}
                      >
                        {groupLabels[type]}
                      </div>
                      {items.map((item) => {
                        globalIndex++
                        const idx = globalIndex
                        const isSelected = idx === selectedIndex
                        const Icon = item.icon
                        const routePath = item.path
                        return (
                          <div
                            key={item.id}
                            id={`cmd-item-${idx}`}
                            role="option"
                            aria-selected={isSelected}
                            data-index={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 10,
                              padding: '8px 10px',
                              borderRadius: 8,
                              cursor: 'pointer',
                              background: isSelected ? 'var(--color-surface-raised)' : 'transparent',
                              transition: 'background 0.1s ease',
                            }}
                          >
                            <Icon
                              size={15}
                              style={{ color: isSelected ? 'var(--color-accent)' : 'var(--color-text-muted)', flexShrink: 0 }}
                            />
                            <span style={{ flex: 1, fontSize: '0.84rem', color: 'var(--color-text)', fontWeight: 500 }}>
                              {item.name}
                            </span>
                            {routePath && (
                              <span style={{
                                overflowWrap: 'anywhere',
                                fontSize: '0.62rem',
                                fontFamily: 'var(--font-mono)',
                                color: 'var(--color-text-subtle)',
                                opacity: 0.5,
                              }}>
                                {routePath}
                              </span>
                            )}
                            {item.badge && (
                              <span
                                style={{
                                  padding: '2px 6px',
                                  fontSize: '0.6rem',
                                  fontFamily: 'var(--font-mono)',
                                  textTransform: 'uppercase',
                                  background: 'var(--color-bg)',
                                  border: '1px solid var(--color-border)',
                                  borderRadius: 4,
                                  color: 'var(--color-accent)',
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                            {item.count !== undefined && (
                              <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                                {item.count}
                              </span>
                            )}
                            {item.external && <ExternalLink size={12} style={{ color: 'var(--color-text-muted)' }} />}
                            {isSelected && !item.external && (
                              <CornerDownLeft size={13} style={{ color: 'var(--color-text-muted)' }} />
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 20,
                padding: '10px 14px',
                borderTop: '1px solid var(--color-border)',
                fontSize: '0.68rem',
                color: 'var(--color-text-muted)',
                fontFamily: 'var(--font-mono)',
                background: 'var(--color-bg)',
              }}
            >
              <span><kbd style={{ padding: '2px 5px', background: 'var(--color-surface)', borderRadius: 4 }}>↑↓</kbd> navigate</span>
              <span><kbd style={{ padding: '2px 5px', background: 'var(--color-surface)', borderRadius: 4 }}>↵</kbd> select</span>
              <span style={{ marginLeft: 'auto' }} role="status" aria-live="polite">
                {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'}
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
