import { Link } from 'react-router-dom'
import { experience } from '../data/experience'
import { aegis, technicalCaseStudies } from '../data/projects'
import { publications } from '../data/research'
import { RESUME_URL } from '../lib/site'
import { identity, socials } from '../onepager/content'
import AegisExample from './AegisExample'

const [currentRole, earlierRole] = experience
const email = `mailto:${identity.email}`
const profileLinks = socials.filter(({ label }) => label === 'GitHub' || label === 'LinkedIn')

function Arrow() {
  return <span className="home-arrow" aria-hidden="true">↗</span>
}

function Etching() {
  return (
    <figure className="etch" aria-hidden="true">
      <svg viewBox="0 0 360 240" fill="none">
        <path className="etch-grid" d="M30 20H330V220H30ZM30 70H330M30 120H330M30 170H330M105 20V220M180 20V220M255 20V220" />
        {Array.from({ length: 33 }, (_, i) => {
          const a = i / 32
          return (
            <path
              key={i}
              stroke="currentColor"
              opacity={i % 8 ? .55 : 1}
              d={`M30 ${112 + 42 * a} C102 ${26 + 128 * a} 132 ${26 + 180 * a} 180 ${120 + 25 * a} S260 ${219 - 124 * a} 330 ${110 - 56 * a}`}
            />
          )
        })}
        <path className="etch-marks" d="M24 20H36M30 14V26M324 220H336M330 214V226" />
      </svg>
      <figcaption><span>Fig. 01</span><span>Signal study</span></figcaption>
    </figure>
  )
}

function HomeIndex({ id, number, title, to, linkText, children }) {
  return (
    <section className="home-index" aria-labelledby={id}>
      <header>
        <div className="folio-label">{number} / System Notes</div>
        <h2 id={id}>{title}</h2>
        <Link className="home-text-link" to={to}>{linkText} <Arrow /></Link>
      </header>
      <ul className="home-index-list">{children}</ul>
    </section>
  )
}

export default function FolioHome() {
  return (
    <div className="folio-home">
      <header className="mast" id="about">
        <Etching />
        <div className="folio-label mast-label">System Notes / Portfolio</div>
        <h1>Himanshu <i>Nakrani</i><span>.</span></h1>
        <p className="mast-role">{currentRole.role}</p>
        <p className="mast-focus">I build LLM systems for querying financial data, retrieving documents, and running AI agents.</p>
        <div className="folio-links">
          <a href={RESUME_URL}>Résumé <Arrow /></a>
          <a href={email}>Email <Arrow /></a>
          {profileLinks.map(({ label, href }) => <a key={label} href={href}>{label} <Arrow /></a>)}
        </div>
        <p className="mast-meta">{currentRole.company} <span aria-hidden="true">/</span> {currentRole.location}</p>
      </header>
      <section className="folio-work" id="highlights" aria-labelledby="featured-title">
        <div>
          <div className="folio-label">01 &nbsp; / &nbsp; Featured project</div>
          <h2 id="featured-title">{aegis.title}</h2>
          <p>{aegis.desc}</p>
          <p className="feature-note">{aegis.fullDesc}</p>
          <a className="home-text-link" href={aegis.link}>View Aegis on GitHub <Arrow /></a>
        </div>
        <AegisExample />
      </section>
      <HomeIndex id="home-work-title" number="02" title="Selected work" to="/projects?filter=all" linkText="All projects">
        {technicalCaseStudies.map(({ title, slug, stack }, index) => (
          <li key={slug} className="home-index-entry">
            <Link className="home-index-row" to={`/projects/${slug}`}>
              <span className="home-row-meta" aria-hidden="true">0{index + 1}</span>
              <span className="home-row-main">
                <span className="home-row-title">{title}</span>
                <span className="home-row-tags">{stack.slice(0, 3).join(' · ')}</span>
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </HomeIndex>
      <HomeIndex id="home-experience-title" number="03" title="Experience" to="/experience" linkText="Full experience">
        {[currentRole, earlierRole].map(({ role, company, period }) => (
          <li key={company} className="home-index-entry home-index-row">
            <span className="home-row-meta">{period}</span>
            <span className="home-row-main">
              <span className="home-row-title">{role}</span>
              <span className="home-row-tags">{company}</span>
            </span>
          </li>
        ))}
      </HomeIndex>
      <HomeIndex id="home-research-title" number="04" title="Research" to="/research" linkText="Research index">
        {publications.map(({ venue, title }, index) => (
          <li key={title} className="home-index-entry">
            <Link className="home-index-row" to={`/research#paper-${index + 1}`}>
              <span className="home-row-meta">{venue}</span>
              <span className="home-row-main">
                <span className="home-row-title">{title}</span>
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </HomeIndex>
      <footer className="home-closing" id="contact" aria-labelledby="home-contact-title">
        <div>
          <div className="folio-label">05 / Contact</div>
          <h2 id="home-contact-title">Get in touch.</h2>
        </div>
        <a className="home-text-link" href={email}>{identity.email} <Arrow /></a>
      </footer>
    </div>
  )
}
