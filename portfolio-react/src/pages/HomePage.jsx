import FolioHome from '../components/FolioHome'
import SEO from '../components/SEO'

export default function HomePage() {
  return (
    <>
      <SEO
        title="Home | Himanshu Nakrani"
        description="Production LLM systems, RAG pipelines, Text-to-SQL work, research deep dives, and contact details for Himanshu Nakrani."
      />

      <FolioHome />
    </>
  )
}
