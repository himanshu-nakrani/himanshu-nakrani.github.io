import { Link } from 'react-router-dom'
import { experience } from '../data/experience'
import { aegis, technicalCaseStudies } from '../data/projects'
import { publications } from '../data/research'
import { RESUME_URL } from '../lib/site'
import { identity, socials } from '../onepager/content'
import AegisExample from './AegisExample'
import ProjectPreview from './ProjectPreview'

const email = `mailto:${identity.email}`
const profileLinks = socials.filter(({ label }) => label === 'GitHub' || label === 'LinkedIn')

function Arrow() {
  return <span className="home-arrow" aria-hidden="true">↗</span>
}

function SignalPlate() {
  return (
    <svg className="mast-plate" viewBox="0 0 400 260" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M24 130h352M200 18v224M118 48l164 164M118 212L282 48" opacity=".22" strokeDasharray="3 5" />
        {[34, 56, 79, 104].map(radius => <circle key={radius} cx="200" cy="130" r={radius} opacity=".28" />)}
        <ellipse cx="200" cy="130" rx="164" ry="42" transform="rotate(-23 200 130)" opacity=".62" />
        <ellipse cx="200" cy="130" rx="164" ry="42" transform="rotate(23 200 130)" opacity=".34" />
        <path d="M200 115v30m-15-15h30M65 58h-17v16m287 128h17v-16" />
      </g>
      <g fill="currentColor">
        <circle cx="200" cy="130" r="5" /><circle cx="280" cy="117" r="4" /><circle cx="108" cy="166" r="4" />
      </g>
    </svg>
  )
}

function HomeIndex({ id, title, to, linkText, children }) {
  return (
    <section className="home-index" aria-labelledby={id}>
      <header>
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
        <SignalPlate />
        <h1>Himanshu <i>Nakrani</i></h1>
        <div className="mast-intro">
          <p className="mast-role">{identity.role} at State Street</p>
          <p className="mast-focus">I build LLM systems for querying financial data, retrieving documents, and running AI agents.</p>
          <div className="folio-links">
            <a href={RESUME_URL}>Résumé <Arrow /></a>
            <a href={email}>Email <Arrow /></a>
            {profileLinks.map(({ label, href }) => <a key={label} href={href}>{label} <Arrow /></a>)}
          </div>
        </div>
        <div className="mast-actions">
          <Link className="mast-demo" to="/#highlights">Try the Aegis example <span aria-hidden="true">↓</span></Link>
          <dl className="mast-index">
            <div><dt>Selected systems</dt><dd>{technicalCaseStudies.length}</dd></div>
            <div><dt>Publications</dt><dd>{publications.length}</dd></div>
          </dl>
        </div>
      </header>
      <section className="folio-work" id="highlights" aria-labelledby="featured-title">
        <div>
          <p className="feature-label">Featured project</p>
          <h2 id="featured-title">{aegis.title}</h2>
          <p>{aegis.desc}</p>
          <p className="feature-note">{aegis.fullDesc}</p>
          <a className="home-text-link" href={aegis.link}>View Aegis on GitHub <Arrow /></a>
        </div>
        <AegisExample />
      </section>
      <HomeIndex id="home-work-title" title="Selected work" to="/projects?filter=all" linkText="All projects">
        {technicalCaseStudies.map(({ title, slug, stack }) => (
          <li key={slug} className="home-index-entry">
            <Link className="home-index-row" to={`/projects/${slug}`}>
              <span className="home-row-main">
                <ProjectPreview slug={slug} />
                <span className="home-row-title">{title}</span>
                <span className="home-row-tags">{stack.slice(0, 3).join(' · ')}</span>
              </span>
              <Arrow />
            </Link>
          </li>
        ))}
      </HomeIndex>
      <div className="home-background">
        <HomeIndex id="home-experience-title" title="Experience" to="/experience" linkText="Full experience">
          {experience.slice(0, 2).map(({ role, company, period }) => (
            <li key={company} className="home-index-entry home-index-row">
              <span className="home-row-main">
                <span className="home-row-title">{company}</span>
                <span className="home-row-tags">{role}</span>
                <span className="home-row-meta">{period}</span>
              </span>
            </li>
          ))}
        </HomeIndex>
        <HomeIndex id="home-research-title" title="Research" to="/research" linkText="Research index">
          {publications.map(({ venue, title }, index) => (
            <li key={title} className="home-index-entry">
              <Link className="home-index-row" to={`/research#paper-${index + 1}`}>
                <span className="home-row-main">
                  <span className="home-row-meta">{venue}</span>
                  <span className="home-row-title">{title}</span>
                </span>
                <Arrow />
              </Link>
            </li>
          ))}
        </HomeIndex>
      </div>
      <footer className="home-closing" id="contact" aria-labelledby="home-contact-title">
        <h2 id="home-contact-title">Get in touch.</h2>
        <a className="home-text-link" href={email}>{identity.email} <Arrow /></a>
      </footer>
    </div>
  )
}
