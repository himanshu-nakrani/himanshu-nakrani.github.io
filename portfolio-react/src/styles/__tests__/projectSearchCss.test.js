import { readFileSync } from 'node:fs'
import postcss from 'postcss'
import { expect, it } from 'vitest'

it('reserves a search column and caps the status column above the stacked layout', () => {
  const css = postcss.parse(readFileSync(new URL('../folio.css', import.meta.url), 'utf8'))
  const columns = rule => rule.nodes.find(node => node.prop === 'grid-template-columns')?.value
  const desktopRow = css.nodes.find(node => node.selector === '.project-search-row')
  const mobile = css.nodes.find(node => node.name === 'media' && node.params === '(max-width: 720px)')
  const mobileRow = mobile.nodes.find(node => node.selector === '.project-search-row')

  expect(columns(desktopRow)).toBe('minmax(16rem, 1fr) fit-content(36%)')
  expect(columns(mobileRow)).toBe('minmax(0, 1fr)')
})
