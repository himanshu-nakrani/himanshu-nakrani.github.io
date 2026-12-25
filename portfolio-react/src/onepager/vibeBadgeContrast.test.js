import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import postcss from 'postcss'
import { expect, it } from 'vitest'

const styles = postcss.parse(readFileSync(new URL('./onepager.css', import.meta.url), 'utf8'))

function declaration(element, target, property) {
  let value
  styles.walkRules(rule => {
    if (!rule.selectors.some(selector => target.test(selector) && element.matches(selector))) return
    rule.walkDecls(property, node => { value = node.value })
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

it.each(['light', 'dark'])('Minimal Vibe project badge meets WCAG AA in %s mode', theme => {
  const { document } = new Window()
  if (theme === 'dark') document.documentElement.dataset.theme = theme
  document.body.className = 'op-active'
  document.body.innerHTML = '<div class="op"><span class="badge badge--vibe">Vibe</span></div>'
  const op = document.querySelector('.op')
  const badge = document.querySelector('.badge--vibe')

  const color = declaration(badge, /\.badge--vibe$/, 'color')
  const background = declaration(badge, /\.badge--vibe$/, 'background')
  const foregroundToken = /^var\((--[\w-]+)\)$/.exec(color)?.[1]
  const mix = /^color-mix\(in srgb, var\((--[\w-]+)\) (\d+)%, transparent\)$/.exec(background)
  expect(foregroundToken).toBeDefined()
  expect(mix).not.toBeNull()

  const [, tintToken, percent] = mix
  const weight = Number(percent) / 100
  const tint = rgb(declaration(op, /\.op$/, tintToken))
  const backdrop = rgb(declaration(document.body, /body\.op-active$/, 'background'))
  const composite = backdrop.map((channel, index) => channel * (1 - weight) + tint[index] * weight)
  const foreground = rgb(declaration(op, /\.op$/, foregroundToken))
  const [min, max] = [luminance(foreground), luminance(composite)].sort((a, b) => a - b)

  expect((max + 0.05) / (min + 0.05)).toBeGreaterThanOrEqual(4.5)
})
