// @vitest-environment happy-dom

import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import ProfilesPage from '../ProfilesPage'

it('includes the visible handles in all profile ledger link names', () => {
  const container = document.createElement('div')
  container.innerHTML = renderToStaticMarkup(
    <MemoryRouter initialEntries={['/profiles']}>
      <ProfilesPage />
    </MemoryRouter>,
  )

  const links = [...container.querySelectorAll('a.profile-card__open')]
  expect(links).toHaveLength(5)

  const mismatches = links.flatMap(link => {
    const handle = link.textContent.trim()
    const name = link.getAttribute('aria-labelledby')
      ?.split(/\s+/).map(id => container.querySelector(`#${CSS.escape(id)}`)?.textContent.trim()).join(' ')
      || link.getAttribute('aria-label') || handle
    return handle && name.startsWith(handle) ? [] : [{ handle, name }]
  })

  expect(mismatches).toEqual([])
})
