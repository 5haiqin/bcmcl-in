import { useEffect } from 'react'
import { SiteLayout } from '../../components/SiteChrome'
import { Hero, ShiftsSection } from './Hero'
import { Committee, Hub, LiveQuizBand, Selections } from './Sections'

export default function Home() {
  useEffect(() => {
    document.title = 'BCMCL — 24×7 Self-Study Library for Govt Exams, Burnpur'
  }, [])
  return (
    <SiteLayout>
      <Hero />
      <ShiftsSection />
      <LiveQuizBand />
      <Hub />
      <Committee />
      <Selections />
    </SiteLayout>
  )
}
