import { useContext } from 'react'
import HeroEnhanced from '../components/HeroEnhanced'
import HomeBentoDashboard from '../components/HomeBentoDashboard'
import FolioHome from '../components/FolioHome'
import SEO from '../components/SEO'
import { DesignModeContext } from '../lib/designMode'

export default function HomePage() {
  const designMode = useContext(DesignModeContext)

  return (
    <>
      <SEO
        title="Home | Himanshu Nakrani"
        description="Production LLM systems, RAG pipelines, Text-to-SQL work, research deep dives, and contact details for Himanshu Nakrani."
      />

      {designMode === 'instrument' ? <FolioHome /> : (
        <>
          <HeroEnhanced designMode={designMode} />
          <HomeBentoDashboard />
        </>
      )}
    </>
  )
}
