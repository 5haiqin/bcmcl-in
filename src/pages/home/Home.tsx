import { SiteLayout } from '../../components/SiteChrome'
import { Hero, SeatSection } from './HeroAndSeats'
import { Committee, ExamsAndQuiz, Facilities, Selections, Updates, Visit } from './Sections'

export default function Home() {
  return (
    <SiteLayout>
      <Hero />
      <SeatSection />
      <Facilities />
      <ExamsAndQuiz />
      <Updates />
      <Committee />
      <Selections />
      <Visit />
    </SiteLayout>
  )
}
