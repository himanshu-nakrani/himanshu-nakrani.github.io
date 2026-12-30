import { useState } from 'react'
import { Check, MessageSquareText, Pause, Pencil, ShieldCheck } from 'lucide-react'

const examples = [
  {
    request: '“Please move my meeting to Friday.”',
    draft: '“What time on Friday works for you?”',
    guardrail: 'The draft makes no promise that the meeting has moved.',
    outcome: 'The reply asks for a time. The meeting is unchanged.',
    endIcon: Check,
  },
  {
    request: '“Can I return my order?”',
    draft: '“Yes, you’ll receive a full refund.”',
    guardrail: 'A rule flags the unverified refund promise.',
    outcome: 'The draft is held for review. No reply is sent.',
    endIcon: Pause,
  },
]

const steps = [
  { label: 'Input', field: 'request', icon: MessageSquareText, next: 'See the draft' },
  { label: 'Agent', field: 'draft', icon: Pencil, next: 'Check the draft' },
  { label: 'Check', field: 'guardrail', icon: ShieldCheck, next: 'See the outcome' },
  { label: 'End', field: 'outcome', next: 'Try the other example' },
]

function Connections({ current }) {
  return (
    <svg className="routes" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
      {steps.slice(0, -1).map(({ field }, i) => (
        <g key={field} transform={`translate(${50 + i * 100} 0)`} stroke={i < current ? 'var(--amber)' : 'var(--soft)'} fill="none">
          {[-2, -1, 0, 1, 2].map(j => (
            <path key={j} d={`M0 40 Q25 ${40 + j * 18} 50 40 T100 40`} />
          ))}
        </g>
      ))}
    </svg>
  )
}

export default function AegisExample() {
  const [sample, setSample] = useState(0)
  const [current, setCurrent] = useState(0)
  const example = examples[sample]
  const step = steps[current]

  function changeExample(direction) {
    setSample((sample + direction + examples.length) % examples.length)
    setCurrent(0)
  }

  return (
    <div className="example-panel">
      <div className="selector">
        <strong>Example run</strong>
        <div className="cycle">
          <button type="button" aria-label="Previous example" onClick={() => changeExample(-1)}>←</button>
          <span>0{sample + 1} / 0{examples.length}</span>
          <button type="button" aria-label="Next example" onClick={() => changeExample(1)}>→</button>
        </div>
      </div>
      <div className="pathway" role="group" aria-label="Workflow steps">
        <Connections current={current} />
        {steps.map(({ label, icon: Icon = example.endIcon }, i) => (
          <button key={label} type="button" aria-pressed={current === i} onClick={() => setCurrent(i)}>
            <span><Icon size={23} aria-hidden="true" /></span>
            {label}
          </button>
        ))}
      </div>
      <div className="output" aria-live="polite" aria-atomic="true">
        <div className="folio-label">0{current + 1} / {step.field}</div>
        <p>{example[step.field]}</p>
      </div>
      <button type="button" className="next" onClick={() => current === steps.length - 1 ? changeExample(1) : setCurrent(current + 1)}>
        {step.next} <span aria-hidden="true">→</span>
      </button>
    </div>
  )
}
