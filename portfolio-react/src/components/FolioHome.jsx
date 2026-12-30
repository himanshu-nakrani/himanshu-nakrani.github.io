import { useState } from 'react'
import { Link } from 'react-router-dom'
import { experience } from '../data/experience'
import { aegis, projects, technicalCaseStudies } from '../data/projects'
import { publications } from '../data/research'
import { ALPHA_COPILOT, YEARS_OF_EXPERIENCE } from '../data/stats'
import { RESUME_URL } from '../lib/site'
import { identity, socials } from '../onepager/content'
import AegisExample from './AegisExample'
import ProjectPreview from './ProjectPreview'

const email = `mailto:${identity.email}`
const profileLinks = socials.filter(({ label }) => label === 'GitHub' || label === 'LinkedIn')
const agentForge = technicalCaseStudies.find(({ slug }) => slug === 'agent-forge')
const alphaCopilotStudy = technicalCaseStudies.find(({ slug }) => slug === 'alpha-copilot')
const sourcefulStudy = technicalCaseStudies.find(({ slug }) => slug === 'sourceful')
const alphaCopilot = projects.find(({ title }) => title === 'Alpha Copilot')
const homeMetrics = [
  { value: YEARS_OF_EXPERIENCE, label: 'Years of experience', note: 'Intern to Emerging Lead' },
  { value: ALPHA_COPILOT.businessUnits, label: 'Business units', note: `${ALPHA_COPILOT.totalUsers} Alpha Copilot users` },
  { value: alphaCopilot.metrics[0].value, label: 'Latency cut', note: 'Average Alpha Copilot response time' },
  { value: publications.length, label: 'Publications', note: 'Text-to-SQL research' },
]
const selectedWork = [
  { title: agentForge.title, slug: agentForge.slug, type: 'Flagship · Production', summary: agentForge.summary, metrics: agentForge.metrics.slice(1) },
  { title: alphaCopilotStudy.title, slug: alphaCopilotStudy.slug, type: 'Text-to-SQL · Production', summary: 'Natural-language queries over structured financial data, with SQL validation and automatic charts.' },
  { title: sourcefulStudy.title, slug: sourcefulStudy.slug, type: 'Document Q&A · Open source', summary: 'A self-hostable notebook for asking questions across PDFs and DOCX files and opening cited passages.', metrics: sourcefulStudy.metrics },
  { title: 'TinyMathReason-1B', slug: 'tinymathreason-1b', type: 'Model research', summary: 'A compact math reasoning model trained from scratch on TPU v4-64 with curated web, code, and math data.', to: '/research/tinymathreason-1b' },
]
const forgeSteps = [
  { label: 'Design', detail: 'Build workflows visually and configure the tools an agent can use.' },
  { label: 'Register', detail: 'Save versions of agent definitions, tool bindings, and deployment settings.' },
  { label: 'Execute', detail: 'Run the agent workflow, including its tool calls and retries.' },
  { label: 'Trace', detail: 'Inspect tool calls and intermediate outputs in a live execution trace.' },
  { label: 'Evaluate', detail: 'Score each run against custom metrics and pass or fail criteria.' },
]

function Arrow() {
  return <span className="home-arrow" aria-hidden="true">↗</span>
}

function SignalPlate() {
  return (
    <svg className="mast-plate" viewBox="0 0 400 260" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <path d="M0 130h400M230 14v232M32 40h340v180H32z" opacity=".24" strokeDasharray="2 5" />
        <circle cx="230" cy="130" r="78" opacity=".35" />
        <circle cx="230" cy="130" r="64" opacity=".35" strokeDasharray="1 4" />
        <circle cx="230" cy="130" r="44" opacity=".26" />
        <ellipse cx="230" cy="130" rx="128" ry="33" transform="rotate(-30 230 130)" opacity=".72" />
        <path d="M0 174h85l45-29h82l18-15m0-13v26m-13-13h26m49-66h57l23-24M230 196v24h-53" opacity=".65" />
        <path d="M32 49v-9h9m322 0h9v9m-9 171h9v-9M32 211v9h9" opacity=".65" />
      </g>
      <g fill="currentColor">
        <circle cx="230" cy="130" r="4" /><circle cx="292" cy="64" r="3" /><circle cx="130" cy="145" r="3" />
      </g>
    </svg>
  )
}

function HomeIndex({ id, title, to, linkText, children }) {
  return (
    <section className="home-index" aria-labelledby={id}>
      <header className="home-section-heading">
        <h2 id={id}>{title}</h2>
        <Link className="home-text-link" to={to}>{linkText} <Arrow /></Link>
      </header>
      <ul className="home-index-list">{children}</ul>
    </section>
  )
}

function HomeMetrics({ items, className, label }) {
  return (
    <dl className={className} aria-label={label}>
      {items.map(({ value, label, note }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd><strong>{value}</strong>{note && <span>{note}</span>}</dd>
        </div>
      ))}
    </dl>
  )
}

function ForgeStepper() {
  const [active, setActive] = useState(0)

  return (
    <div className="home-forge">
      <ol className="home-forge-steps" aria-label="Agent Forge workflow">
        {forgeSteps.map(({ label }, index) => (
          <li key={label}>
            <button type="button" aria-pressed={active === index} onClick={() => setActive(index)}>
              <span aria-hidden="true">0{index + 1}</span>{label}
            </button>
          </li>
        ))}
      </ol>
      <p className="home-forge-detail" aria-live="polite">{forgeSteps[active].detail}</p>
    </div>
  )
}

function HomeProject({ item }) {
  const { title, type, summary, slug, to = `/projects/${slug}` } = item
  const project = projects.find(project => project.title === title)
  const featured = slug === agentForge.slug

  return (
    <li className={`home-project${featured ? ' home-project--flagship' : ''}`}>
      <article>
        <div className="home-project-copy">
          <p className="home-eyebrow">{type}</p>
          <h3>{title}</h3>
          <p className="home-description">{summary}</p>
          <ul className="home-tags" aria-label={`${title} technologies`}>
            {project.tags.slice(0, 3).map(tag => <li key={tag}>{tag}</li>)}
          </ul>
        </div>
        <div className="home-project-visual">
          <ProjectPreview slug={slug} />
          {featured && <ForgeStepper />}
        </div>
        <HomeMetrics items={(item.metrics ?? project.metrics).slice(0, 3)} className="home-card-metrics" label={`${title} metrics`} />
        <Link className="home-text-link" to={to}>Read case study<span className="sr-only">: {title}</span><Arrow /></Link>
      </article>
    </li>
  )
}

function CareerSnapshot() {
  return (
    <HomeIndex id="home-experience-title" title="Career snapshot" to="/experience" linkText="Full experience">
      {experience.slice(0, 2).map(({ role, company, period, progressionSteps, currentRoleStep, highlights }, index) => (
        <li key={company} className={`home-career${index === 0 ? ' home-career--current' : ''}`}>
          <p className="home-eyebrow">{index === 0 ? 'Current role' : 'Earlier role'} · {period}</p>
          <h3>{company}</h3>
          <p className="home-description">{role}</p>
          {progressionSteps?.length > 0 && (
            <ol className="home-career-track" aria-label="Role progression">
              {progressionSteps.map(step => (
                <li key={step} aria-current={step === currentRoleStep ? 'step' : undefined}>
                  {step === 'Software Development Intern' ? 'Intern' : step === 'Senior Associate' ? 'Sr. Associate' : step}
                </li>
              ))}
            </ol>
          )}
          {highlights?.length > 0 && index === 0 && (
            <HomeMetrics items={highlights} className="home-card-metrics" label="State Street highlights" />
          )}
        </li>
      ))}
    </HomeIndex>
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
      <div className="home-ledger">
        <HomeMetrics items={homeMetrics} className="home-metric-strip" label="Portfolio in numbers" />
        <HomeIndex id="home-work-title" title="Selected work" to="/projects?filter=all" linkText="All projects">
          {selectedWork.map(item => <HomeProject key={item.slug} item={item} />)}
        </HomeIndex>
        <CareerSnapshot />
        <HomeIndex id="home-research-title" title="Research" to="/research" linkText="Research index">
          {publications.map(({ venue, title, desc }, index) => (
            <li key={title} className="home-paper">
              <p className="home-eyebrow">{venue}</p>
              <h3><Link to={`/research#paper-${index + 1}`}>{title} <Arrow /></Link></h3>
              <p className="home-description">{desc}</p>
            </li>
          ))}
        </HomeIndex>
        <footer className="home-closing" id="contact" aria-labelledby="home-contact-title">
          <div>
            <p className="home-eyebrow">Contact</p>
            <h2 id="home-contact-title">Let’s talk about your project.</h2>
            <p className="home-description">I’m happy to talk about Text-to-SQL, document retrieval, agent workflows, or applied model research.</p>
          </div>
          <div className="home-contact-links">
            <a className="home-cta" href={email}>Email me <Arrow /></a>
            <a className="home-text-link" href={email}>{identity.email} <Arrow /></a>
            <a className="home-text-link" href={RESUME_URL}>Download résumé <Arrow /></a>
          </div>
        </footer>
      </div>
    </div>
  )
}
