import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import SEO from '../components/SEO'

export default function NotFoundPage() {
  return (
    <section className="mvp2-page folio-missing">
      <SEO
        title="Page not found | Himanshu Nakrani"
        description="This page may have moved or the address may be incorrect."
        noindex
      />
      <PageHeader
        kicker="404 / System Notes"
        title="Page not found"
        description="This page may have moved or the address may be incorrect."
      />
      <div className="folio-missing-actions">
        <Link to="/" className="btn btn--primary">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Home
        </Link>
        <Link to="/projects" className="btn btn--ghost">
          Browse Projects
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
