// @vitest-environment happy-dom

import { MotionConfig } from 'framer-motion'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import SkillsPage from '../SkillsPage'

it('lists the AWS Generative AI Developer certification with its Credly verification link', async () => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)

  try {
    await act(async () => {
      root.render(
        <MotionConfig isStatic>
          <MemoryRouter initialEntries={['/skills']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <SkillsPage />
          </MemoryRouter>
        </MotionConfig>,
      )
    })

    const title = 'AWS Certified Generative AI Developer - Professional'
    const credential = [...container.querySelectorAll('#certifications a')].find(
      (link) => link.textContent === title,
    )

    expect(credential?.getAttribute('href')).toBe(
      'https://www.credly.com/badges/3a733df7-7356-4036-ad66-2a55540b91ed/linked_in_profile',
    )
  } finally {
    act(() => root.unmount())
    container.remove()
    vi.unstubAllGlobals()
  }
})
