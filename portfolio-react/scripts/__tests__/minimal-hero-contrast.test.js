import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

const css = postcss.parse(readFileSync(new URL('../../src/onepager/onepager.css', import.meta.url), 'utf8'))
const dark = ":root[data-theme='dark']"

function declaration(selector, property) {
  let value
  css.walkRules(rule => {
    if (!rule.selectors.includes(selector)) return
    rule.walkDecls(property, decl => { value = decl.value })
  })
  return value
}

function luminance(hex) {
  expect(hex).toMatch(/^#[0-9a-f]{6}$/i)
  return hex.slice(1).match(/../g).reduce((sum, pair, index) => {
    const channel = parseInt(pair, 16) / 255
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    return sum + linear * [0.2126, 0.7152, 0.0722][index]
  }, 0)
}

describe.each([
  { theme: 'light', root: '' },
  { theme: 'dark', root: dark + ' ' },
])('Minimal hero contrast in $theme mode', ({ root }) => {
  it.each([
    '.status-line',
    '.hero__meta-right',
    '.hero__typing',
    '.hero__bio',
    '.hero__caption',
    '.stat__label',
  ])('%s meets WCAG AA for normal text', (selector) => {
    const color = declaration('.op ' + selector, 'color')
    const token = color?.match(/^var\((--[\w-]+)\)$/)?.[1]
    const foreground = token
      ? declaration(root + '.op', token) ?? declaration('.op', token)
      : color
    const background = declaration(root + 'body.op-active', 'background')
    const [min, max] = [luminance(foreground), luminance(background)].sort((a, b) => a - b)

    expect((max + 0.05) / (min + 0.05)).toBeGreaterThanOrEqual(4.5)
  })
})
