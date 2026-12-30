const previews = {
  aegis: { labels: ['Input', 'Agent', 'Check'], path: 'M24 65H75V30H135V65H198V95H255M198 65V28H255', points: [[24,65],[135,30],[198,65],[255,28],[255,95]] },
  'alpha-copilot': { labels: ['Query', 'Schema', 'SQL'], path: 'M24 61H92L124 25H182L214 61H272M92 61l32 35h58l32-35', points: [[24,61],[92,61],[153,25],[153,96],[272,61]] },
  'agent-forge': { labels: ['Builder', 'Engine', 'Trace'], path: 'M30 60H105V34H184V60H266M105 60V86H184V60M184 34H226V17M184 86H226V103', points: [[30,60],[105,60],[184,60],[226,17],[226,103],[266,60]] },
  wealthai: { labels: ['Portfolio', 'Market data', 'Narrative'], path: 'M24 36H83L118 60H192L224 36H270M24 84H83L118 60M224 52H270M224 68H258M224 84H264', points: [[24,36],[24,84],[118,60],[192,60],[270,36]] },
  'fund-prospectus-rag': { labels: ['Documents', 'Search', 'Citations'], path: 'M26 25H72L125 60H182L225 25H270M26 95H72l53-35M182 60l43 35h45', points: [[26,25],[26,95],[154,60],[270,25],[270,95]] },
  sourceful: { labels: ['Ingest', 'Retrieve', 'Cite'], path: 'M30 27h40v66H30zM70 60h42l25-31h50l25 31-25 31h-50l-25-31M212 60h26v-27h30M238 60v27h30', points: [[90,60],[162,29],[162,91],[238,60],[268,33],[268,87]] },
  'tinymathreason-1b': { labels: ['Tokenize', 'Pretrain', 'Checkpoint'], path: 'M26 37h35v46h34V37h34v46h34V37h34v46h34V60h43', points: [[26,37],[95,83],[163,83],[231,83],[274,60]] },
}

export default function ProjectPreview({ slug }) {
  const preview = previews[slug]
  if (!preview) return null

  return (
    <div className="project-preview" aria-hidden="true">
      <svg viewBox="0 0 300 120" fill="none">
        <path d="M0 60h300M150 0v120" stroke="currentColor" opacity=".22" strokeDasharray="2 5" />
        <path className="project-preview__trace" d={preview.path} stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {preview.points.map(([x, y]) => (
          <g key={`${x},${y}`}>
            <circle cx={x} cy={y} r="9" stroke="currentColor" opacity=".4" />
            <circle cx={x} cy={y} r="3" fill="currentColor" />
          </g>
        ))}
      </svg>
      <div className="project-preview__legend">{preview.labels.map(label => <span key={label}>{label}</span>)}</div>
    </div>
  )
}
