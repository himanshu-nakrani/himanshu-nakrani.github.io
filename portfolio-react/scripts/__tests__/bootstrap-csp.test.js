import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import { expect, it } from 'vitest'

it('allows the inline bootstrap scripts in the Vercel Content Security Policy', async () => {
  const config = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'))
  const siteHeaders = config.headers.find(({ source }) => source === '/(.*)')?.headers
  const csp = siteHeaders?.find(({ key }) => key.toLowerCase() === 'content-security-policy')?.value
  const scriptSources = csp?.split(';').map((directive) => directive.trim().split(/\s+/))
    .find(([name]) => name === 'script-src')?.slice(1)
  expect(scriptSources, 'Vercel must define a site-wide script-src directive').toBeDefined()

  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
  const window = new Window({ settings: { disableJavaScriptEvaluation: true } })
  try {
    const document = new window.DOMParser().parseFromString(html.replace(/\r\n?/g, '\n'), 'text/html')
    const inlineScripts = document.querySelectorAll('script:not([src])')
    expect(inlineScripts.length).toBeGreaterThan(0)

    for (const script of inlineScripts) {
      const hash = createHash('sha256').update(script.textContent).digest('base64')
      expect(scriptSources).toContain(`'sha256-${hash}'`)
    }
  } finally {
    await window.happyDOM.close()
  }
})
