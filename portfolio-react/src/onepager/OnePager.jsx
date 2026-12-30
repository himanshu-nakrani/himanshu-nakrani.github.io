import { useLayoutEffect } from 'react'

import SEO from '../components/SEO'
import { SkipLink } from './components/SkipLink'
import Nav from './components/Nav'
import Hero from './components/Hero'
import StackStrip from './components/StackStrip'
import About from './components/About'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Research from './components/Research'
import Skills from './components/Skills'
import Profiles from './components/Profiles'
import Testimonials from './components/Testimonials'
import Contact from './components/Contact'
import Footer from './components/Footer'
import './onepager.css'

/**
 * The redesigned one-pager. Mounted at /minimal from the host portfolio.
 * All styles are scoped under `.op`; page-level background is swapped via
 * the `op-active` class while this route is mounted.
 */
export default function OnePager({ isDark, setIsDark }) {
  // Take over the page shell (background, smooth scrolling) while mounted.
  useLayoutEffect(() => {
    const { documentElement: html, body } = document
    const hadSmooth = html.style.scrollBehavior
    html.classList.add('op-active')
    body.classList.add('op-active')
    return () => {
      html.classList.remove('op-active')
      body.classList.remove('op-active')
      if (hadSmooth === '') html.style.scrollBehavior = ''
    }
  }, [])

  return (
    <div className="op">
      <SEO />
      <SkipLink targetId="op-main-content" />
      <Nav isDark={isDark} onThemeChange={() => setIsDark(!isDark)} />

      <main id="op-main-content" tabIndex={-1} style={{ outline: 'none' }}>
        <Hero />
        <StackStrip />
        <About />
        <Experience />
        <Projects />
        <Research />
        <Skills />
        <Profiles />
        <Testimonials />
        <Contact />
      </main>

      <Footer />
    </div>
  )
}
