/**
 * Strict allowlist sanitizer for the third-party ghchart SVG.
 *
 * The SVG is rebuilt from parsed tokens: only known elements and attributes
 * with tightly validated values are emitted. Anything else (scripts, event
 * handlers, foreignObject, href/url references, comments, CDATA) is dropped.
 * Input that cannot be tokenized as plain SVG markup is rejected.
 */

const PROLOG =
  '<?xml version="1.0" standalone="no"?>\n'
  + '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">'

const SVG_NS = 'http://www.w3.org/2000/svg'
const NUMBER = /^-?\d+(\.\d+)?(px|%)?$/
const STYLE = /^[\w\s#:;.,%'-]*$/

const ALLOWED_ATTRS = {
  version: /^\d+(\.\d+)?$/,
  xmlns: new RegExp(`^${SVG_NS.replace(/[./]/g, '\\$&')}$`),
  width: NUMBER,
  height: NUMBER,
  x: NUMBER,
  y: NUMBER,
  viewBox: /^[-\d.\s,]+$/,
  style: STYLE,
  'data-score': /^\d+$/,
  'data-date': /^\d{4}-\d{2}-\d{2}$/,
}

const ALLOWED_ELEMENTS = new Set(['svg', 'g', 'rect', 'text'])

const PROLOG_RE = /^\s*(<\?xml[^>]*\?>\s*)?(<!DOCTYPE[^>[]*>\s*)?/
const TOKEN_RE = /<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[^\s=/>]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/y
const ATTR_RE = /([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
const ENTITY_SAFE_TEXT = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g

function sanitizeAttrs(raw) {
  let out = ''
  for (const match of raw.matchAll(ATTR_RE)) {
    const name = match[1]
    const value = match[2] ?? match[3]
    const rule = Object.prototype.hasOwnProperty.call(ALLOWED_ATTRS, name) ? ALLOWED_ATTRS[name] : null
    if (rule && rule.test(value)) out += ` ${name}="${value}"`
  }
  return out
}

export function sanitizeGhchartSvg(svg) {
  if (typeof svg !== 'string') throw new Error('SVG payload must be a string')
  const body = svg.replace(PROLOG_RE, '')
  const stack = []
  let dropDepth = 0
  let out = ''
  let sawRoot = false

  TOKEN_RE.lastIndex = 0
  while (TOKEN_RE.lastIndex < body.length) {
    const start = TOKEN_RE.lastIndex
    const match = TOKEN_RE.exec(body)
    if (!match || match.index !== start) {
      throw new Error('Rejected SVG: unsupported markup')
    }
    const [, closing, rawName, rawAttrs, selfClosing, text] = match

    if (text !== undefined) {
      if (stack.length === 0) {
        if (text.trim()) throw new Error('Rejected SVG: text outside root element')
        continue
      }
      if (dropDepth === 0) out += text.replace(ENTITY_SAFE_TEXT, '&amp;').replace(/>/g, '&gt;')
      continue
    }

    const name = rawName.toLowerCase()
    if (closing) {
      if (stack.pop() !== name) throw new Error('Rejected SVG: mismatched tags')
      if (dropDepth > 0) dropDepth--
      else out += `</${name}>`
      continue
    }

    if (stack.length === 0) {
      if (sawRoot || name !== 'svg') throw new Error('Rejected SVG: root element must be a single <svg>')
      sawRoot = true
    }

    const allowed = dropDepth === 0 && ALLOWED_ELEMENTS.has(name)
    if (allowed) out += `<${name}${sanitizeAttrs(rawAttrs)}${selfClosing ? '/' : ''}>`
    if (!selfClosing) {
      stack.push(name)
      if (!allowed) dropDepth++
    }
  }

  if (!sawRoot || stack.length) throw new Error('Rejected SVG: unbalanced markup')
  return PROLOG + out
}
