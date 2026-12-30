import { getItem } from './storage'

export const THEME_STORAGE_KEY = 'theme'
export const DESIGN_STORAGE_KEY = 'design-mode'

const THEME_META_SELECTOR = 'meta[name="theme-color"]'
const DESIGN_MODES = new Set(['classic', 'instrument'])

function updateThemeColor() {
  const meta = document.querySelector(THEME_META_SELECTOR)
  if (!meta) return

  const { design, theme } = document.documentElement.dataset
  const isDark = theme === 'dark'
  meta.content = design === 'instrument'
    ? (isDark ? '#12130f' : '#eee8dc')
    : (isDark ? '#0d0d0f' : '#f5f0e8')
}

/**
 * Get preferred theme from localStorage or system preference
 * @returns 'dark' | 'light'
 */
export function getPreferredTheme() {
  if (typeof window === 'undefined') return 'light'

  const savedTheme = getItem(THEME_STORAGE_KEY)
  if (savedTheme === 'dark' || savedTheme === 'light') {
    return savedTheme
  }

  if (window.location.pathname === '/' && getPreferredDesignMode() === 'instrument') return 'dark'

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

/**
 * Get selected design version from localStorage.
 * @returns 'classic' | 'instrument'
 */
export function getPreferredDesignMode() {
  if (typeof window === 'undefined') return 'instrument'

  const savedDesignMode = getItem(DESIGN_STORAGE_KEY)
  return DESIGN_MODES.has(savedDesignMode) ? savedDesignMode : 'instrument'
}

/**
 * Apply theme to document.
 * Light = default :root (cream), Dark = data-theme="dark"
 * @param {string} theme - 'dark' or 'light'
 */
export function applyTheme(theme) {
  if (typeof document === 'undefined') return

  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark')
    document.documentElement.style.colorScheme = 'dark'
  } else {
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.style.colorScheme = 'light'
  }

  updateThemeColor()
}

/**
 * Apply design version to document.
 * Instrument = default Living Research Instrument, Classic = previous application theme.
 * @param {string} designMode - 'classic' or 'instrument'
 */
export function applyDesignMode(designMode) {
  if (typeof document === 'undefined') return

  if (designMode === 'instrument') {
    document.documentElement.setAttribute('data-design', 'instrument')
  } else {
    document.documentElement.removeAttribute('data-design')
  }

  updateThemeColor()
}
