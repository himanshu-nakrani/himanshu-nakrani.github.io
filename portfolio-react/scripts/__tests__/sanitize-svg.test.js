import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { sanitizeGhchartSvg } from '../sanitize-svg.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const COMMITTED = join(__dirname, '..', '..', 'public', 'gh-contributions.svg')

const UNSAFE = /<script|<foreignobject|<use|<image|<a[\s>]|\son\w+\s*=|href|url\(|javascript:|<!--|<!\[CDATA/i

describe('sanitizeGhchartSvg', () => {
  it('leaves the committed ghchart SVG unchanged', () => {
    const committed = readFileSync(COMMITTED, 'utf8')
    expect(sanitizeGhchartSvg(committed)).toBe(committed.replace(' xmlns:xlink="http://www.w3.org/1999/xlink"', ''))
  })

  it('strips scripts, event handlers, foreignObject and external references', () => {
    const malicious = `<?xml version="1.0"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="663" height="104" onload="alert(1)">
  <script>alert(document.domain)</script>
  <rect style="fill:#161b22" x="1" y="2" width="10" height="10" onclick="alert(4)" onmouseover='alert(5)'/>
  <rect style="fill:url(javascript:alert(6))" x="1" y="2"/>
  <foreignObject width="100" height="100"><div xmlns="http://www.w3.org/1999/xhtml"><img src="x" onerror="alert(7)"/></div></foreignObject>
  <a href="javascript:alert(8)"><text x="1" y="2">click</text></a>
  <use xlink:href="https://evil.example/x.svg#a"/>
  <image href="https://evil.example/x.png"/>
  <text x="5" y="10">Jan</text>
</svg>`
    const clean = sanitizeGhchartSvg(malicious)
    expect(clean).not.toMatch(UNSAFE)
    expect(clean).not.toMatch(/alert/)
    expect(clean).toContain('<text x="5" y="10">Jan</text>')
    expect(clean).toContain('<rect style="fill:#161b22" x="1" y="2" width="10" height="10"/>')
  })

  it('removes event handlers and scripts from a minimal payload', () => {
    const clean = sanitizeGhchartSvg('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><rect x="1"/></svg>')
    expect(clean).not.toMatch(UNSAFE)
    expect(clean).toContain('<svg xmlns="http://www.w3.org/2000/svg"><rect x="1"/></svg>')
  })

  it('rejects markup it cannot safely parse', () => {
    expect(() => sanitizeGhchartSvg('<html><body onload="alert(1)"></body></html>')).toThrow()
    expect(() => sanitizeGhchartSvg('<svg><rect x="1"></svg>')).toThrow()
    expect(() => sanitizeGhchartSvg('<svg><rect x=1 onload=alert(1)/></svg>')).toThrow()
    expect(() => sanitizeGhchartSvg('not an svg')).toThrow()
    expect(() => sanitizeGhchartSvg('<svg><!-- x --><rect x="1"/></svg>')).toThrow()
    expect(() => sanitizeGhchartSvg('<svg><script><![CDATA[ alert(2) ]]></script></svg>')).toThrow()
  })
})
