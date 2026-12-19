import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const readSource = path => readFileSync(new URL(path, import.meta.url), 'utf8')

it('keeps Profiles ledger styles with the lazy Profiles page', () => {
  const entry = readSource('../../index.css')
  const profiles = readSource('../../pages/ProfilesPage.css')

  expect(readSource('../../pages/ProfilesPage.jsx')).toContain("import './ProfilesPage.css'")
  for (const selector of [
    '.profiles-ledger {',
    '.profile-ledger-row {',
    '.profile-ledger-row--featured',
    '.profile-ledger-row.profile-ledger-row--featured::before',
    ':root[data-design="instrument"] .kaggle-work-card',
    '.kaggle-work-grid {',
    '.activity-stream__track {',
  ]) {
    expect(profiles).toContain(selector)
    expect(entry).not.toContain(selector)
  }
  expect(entry).toContain("@import './styles/tokens.css'")
  expect(entry).toContain('.signal-index {')
})
