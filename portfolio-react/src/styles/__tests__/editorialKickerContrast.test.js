import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const indexCss = readFileSync(new URL('../../index.css', import.meta.url), 'utf8')
const tokensCss = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8')

function extractRuleBody(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = css.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`))
  return match ? match[1] : null
}

function parseHex(hex) {
  const clean = hex.trim().replace(/^#/, '')
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ]
}

function relativeLuminance([r, g, b]) {
  const channel = (v) => {
    const s = v / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(parseHex(fgHex))
  const l2 = relativeLuminance(parseHex(bgHex))
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

function extractToken(blockBody, tokenName) {
  const escaped = tokenName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = blockBody.match(new RegExp(`${escaped}:\\s*(#[0-9a-fA-F]{6})`))
  return match ? match[1] : null
}

const THEME_BLOCKS = [
  { name: 'Classic / light', selector: ':root' },
  { name: 'Classic / dark', selector: ':root[data-theme="dark"]' },
  { name: 'Instrument / light', selector: ':root[data-design="instrument"]' },
  { name: 'Instrument / dark', selector: ':root[data-design="instrument"][data-theme="dark"]' },
]

describe('editorial kicker contrast', () => {
  it('uses the AA-safe accent foreground token while keeping the decorative hairline accent', () => {
    const kickerBody = extractRuleBody(indexCss, '.editorial-kicker')
    const hairlineBody = extractRuleBody(indexCss, '.editorial-kicker::before')

    expect(kickerBody).toMatch(/color:\s*var\(--color-accent-strong\)\s*;/)
    expect(hairlineBody).toMatch(/background:\s*var\(--color-accent\)\s*;/)
  })

  it.each(THEME_BLOCKS)('meets WCAG AA (>= 4.5:1) on bg and surface in $name', ({ selector }) => {
    const kickerBody = extractRuleBody(indexCss, '.editorial-kicker')
    const tokenMatch = kickerBody?.match(/color:\s*var\((--[a-z0-9-]+)\)\s*;/)
    expect(tokenMatch).not.toBeNull()

    const fgToken = tokenMatch[1]
    const blockBody = extractRuleBody(tokensCss, selector)
    expect(blockBody).not.toBeNull()

    const fg = extractToken(blockBody, fgToken)
    const bg = extractToken(blockBody, '--color-bg')
    const surface = extractToken(blockBody, '--color-surface')

    expect(fg).not.toBeNull()
    expect(bg).not.toBeNull()
    expect(surface).not.toBeNull()

    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(fg, surface)).toBeGreaterThanOrEqual(4.5)
  })
})
