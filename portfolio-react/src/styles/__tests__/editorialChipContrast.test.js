import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import postcss from 'postcss'
import { expect, it } from 'vitest'

const styles = postcss.parse(readFileSync(new URL('../../index.css', import.meta.url), 'utf8'))
const tokens = postcss.parse(readFileSync(new URL('../tokens.css', import.meta.url), 'utf8'))

function declaration(css, element, target, property) {
  let value
  css.walkRules(rule => {
    if (!rule.selectors.some(selector => target.test(selector) && element.matches(selector))) return
    rule.nodes.forEach(node => {
      if (node.type === 'decl' && node.prop === property) value = node.value
    })
  })
  return value
}

function rgb(hex) {
  expect(hex).toMatch(/^#[0-9a-f]{6}$/i)
  return hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255)
}

function luminance(channels) {
  return channels.reduce((sum, channel, index) => {
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    return sum + linear * [0.2126, 0.7152, 0.0722][index]
  }, 0)
}

it.each([
  { design: 'classic', theme: 'light' },
  { design: 'classic', theme: 'dark' },
  { design: 'instrument', theme: 'light' },
  { design: 'instrument', theme: 'dark' },
])('editorial chip text meets WCAG AA in $design / $theme', ({ design, theme }) => {
  const { document } = new Window()
  const root = document.documentElement
  if (design === 'instrument') root.dataset.design = design
  if (theme === 'dark') root.dataset.theme = theme
  const chip = document.body.appendChild(document.createElement('span'))
  chip.className = 'editorial-chip'

  const tokenRgb = token => rgb(declaration(tokens, root, /^:root/, token))
  const color = declaration(styles, chip, /\.editorial-chip$/, 'color')
  const background = declaration(styles, chip, /\.editorial-chip$/, 'background')
  const foregroundToken = /^var\((--[\w-]+)\)$/.exec(color)?.[1]
  const mix = /^color-mix\(in srgb, var\((--[\w-]+)\) (\d+)%, var\((--[\w-]+)\)\)$/.exec(background)
  expect(foregroundToken).toBeDefined()
  expect(mix).not.toBeNull()

  const [, tint, percent, surface] = mix
  const weight = Number(percent) / 100
  const tintRgb = tokenRgb(tint)
  const bg = tokenRgb(surface).map((channel, index) => channel * (1 - weight) + tintRgb[index] * weight)
  const [min, max] = [luminance(tokenRgb(foregroundToken)), luminance(bg)].sort((a, b) => a - b)

  expect((max + 0.05) / (min + 0.05)).toBeGreaterThanOrEqual(4.5)
})
