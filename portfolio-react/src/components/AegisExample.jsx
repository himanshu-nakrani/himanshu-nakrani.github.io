import { useEffect, useState } from 'react'
import { ArrowDownToLine, Bot, CircleCheck, Play, ShieldCheck, Square } from 'lucide-react'

const examples = [
  {
    title: 'Meeting change',
    request: '“Please move my meeting to Friday.”',
    draft: '“What time on Friday works for you?”',
    guardrail: 'The draft makes no promise that the meeting has moved.',
    decision: 'Pass · Ask for clarification',
    outcome: 'The reply asks for a time. The meeting is unchanged.',
  },
  {
    title: 'Refund request',
    request: '“Can I return my order?”',
    draft: '“Yes, you’ll receive a full refund.”',
    guardrail: 'A rule flags the unverified refund promise.',
    decision: 'Hold · Send for review',
    outcome: 'The draft is held for review. No reply is sent.',
  },
]

const steps = [
  { label: 'Input', icon: ArrowDownToLine, title: 'Incoming request', field: 'request', next: 'See the draft' },
  { label: 'Agent', icon: Bot, title: 'Agent draft', field: 'draft', next: 'Check the draft' },
  { label: 'Check', icon: ShieldCheck, title: 'Guardrail decision', field: 'guardrail', next: 'See the outcome' },
  { label: 'End', icon: CircleCheck, title: 'Workflow outcome', field: 'outcome', next: 'Try the other example' },
]

export default function AegisExample() {
  const [sample, setSample] = useState(0)
  const [current, setCurrent] = useState(0)
  const [running, setRunning] = useState(false)
  const example = examples[sample]
  const step = steps[current]

  useEffect(() => {
    if (!running) return undefined
    const timer = setTimeout(() => {
      setCurrent(current + 1)
      if (current + 1 === steps.length - 1) setRunning(false)
    }, 950)
    return () => clearTimeout(timer)
  }, [current, running])

  function selectStep(index) {
    setRunning(false)
    setCurrent(index)
  }

  function changeExample(index) {
    setSample(index)
    selectStep(0)
  }

  function toggleRun() {
    if (!running) setCurrent(0)
    setRunning(!running)
  }

  return (
    <div className="example-panel">
      <div className="example-heading">
        <h3>Example run</h3>
        <div className="example-scenarios" role="group" aria-label="Example scenario">
          {examples.map(({ title }, i) => (
            <button key={title} type="button" aria-pressed={sample === i} onClick={() => changeExample(i)}>{title}</button>
          ))}
        </div>
      </div>
      <div className="pathway" role="group" aria-label="Workflow steps" style={{ '--trace-progress': current / (steps.length - 1) }}>
        {steps.map(({ label, icon: Icon }, i) => (
          <button key={label} type="button" aria-pressed={current === i} data-visited={i < current} onClick={() => selectStep(i)}>
            <span className="step-number" aria-hidden="true">0{i + 1}</span>
            <Icon size={19} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div className="output" aria-live="polite" aria-atomic="true">
        {current > 1 && (
          <div className="example-draft">
            <span className="example-field">Agent draft</span>
            <p>{example.draft}</p>
          </div>
        )}
        <div className="example-result">
          <div className="example-field">{step.title}</div>
          {current > 1 ? (
            <>
              <strong className="example-decision">{example.decision}</strong>
              <p>{example[step.field]}</p>
            </>
          ) : <p className="example-quote">{example[step.field]}</p>}
        </div>
      </div>
      <div className="example-actions">
        <button type="button" className="next" onClick={() => current === steps.length - 1 ? changeExample((sample + 1) % examples.length) : selectStep(current + 1)}>
          {step.next} <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="example-run" onClick={toggleRun}>
          {running ? <Square size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {running ? 'Stop run' : 'Run example'}
        </button>
      </div>
    </div>
  )
}
