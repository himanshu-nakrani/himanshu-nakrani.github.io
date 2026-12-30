import { Link } from 'react-router-dom'
import { aegis } from '../data/projects'
import { RESUME_URL } from '../lib/site'
import AegisExample from './AegisExample'

function Etching() {
  return (
    <svg className="etch" aria-hidden="true" viewBox="0 0 380 300" preserveAspectRatio="none">
      {Array.from({ length: 45 }, (_, i) => {
        const a = i / 44
        return (
          <path
            key={i}
            fill="none"
            stroke={i % 6 ? 'var(--amber)' : 'var(--soft)'}
            strokeWidth={i % 6 ? 0.92 : 1.3}
            d={`M0 ${184 + a} C136 ${220 - 390 * a} 174 ${360 - a * 95} 253 ${142 - 60 * a} S370 ${15 + 205 * a} 400 ${137 + 108 * a}`}
          />
        )
      })}
    </svg>
  )
}

export default function FolioHome() {
  return (
    <div className="folio-home">
      <header className="mast" id="about">
        <Etching />
        <h1>Himanshu <i>Nakrani</i><span>.</span></h1>
        <p>AI software developer at State Street</p>
        <div className="folio-links" id="contact">
          <a href={RESUME_URL}>Résumé <span aria-hidden="true">↗</span></a>
          <a href="mailto:himanshunakrani0@gmail.com">Email <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      <section className="folio-work" id="highlights" aria-labelledby="featured-title">
        <div>
          <div className="folio-label">01 &nbsp; / &nbsp; Featured project</div>
          <h2 id="featured-title">{aegis.title}</h2>
          <p>{aegis.desc}</p>
          <a className="repo" href={aegis.link}>View Aegis on GitHub <span aria-hidden="true">↗</span></a>
        </div>
        <AegisExample />
      </section>
      <footer className="folio-home-footer">
        <span className="folio-label">System Notes / Continue reading</span>
        <Link to="/projects?filter=all">All projects <span aria-hidden="true">↗</span></Link>
        <Link to="/research">Research <span aria-hidden="true">↗</span></Link>
      </footer>
    </div>
  )
}
