import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Accessibility, AirVent, ArrowRight, BookOpenCheck, Briefcase, Car, Cctv, Droplets, ExternalLink, Lock, Newspaper, Plug, Radio, Timer, Trophy, Wifi } from 'lucide-react'
import { achievers, committee, examTracks, imagery, library, type CurrentAffair, type JobOpening } from '../../data/libraryConfig'
import { activeQuestions, rankAttempts, useDemo } from '../../store/demoStore'
import { formatDate, num, relativeTime } from '../../lib/format'
import { SmartImage } from '../../components/SmartImage'
import { SegmentedTabs } from '../../components/SegmentedTabs'
import { AffairDrawer, CategoryTag, DeadlineBadge, JobDrawer } from '../../components/Briefs'
import { SectionHead } from './Hero'

/* ------------------------------------------------------------------ */
/* Live quiz                                                           */
/* ------------------------------------------------------------------ */

export function LiveQuizBand() {
  const quiz = useDemo((s) => s.quiz)
  const count = activeQuestions(quiz).length
  const top = rankAttempts(quiz.attempts).slice(0, 3)

  return (
    <section className="shell" aria-labelledby="quiz-title">
      <div className="card-dark relative overflow-hidden p-6 sm:p-8 lg:grid lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-10 lg:p-10">
        <div className="night-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative">
          {quiz.isLive ? (
            <p className="chip bg-live py-1 text-white" aria-live="polite">
              <span className="h-2 w-2 animate-[live-pulse_1.6s_ease-out_infinite] rounded-full bg-white" aria-hidden="true" />
              LIVE NOW
            </p>
          ) : (
            <p className="chip bg-white/10 py-1 text-white/75" aria-live="polite">
              <span className="h-2 w-2 rounded-full bg-white/40" aria-hidden="true" />
              Offline · goes live Saturday, 8 PM
            </p>
          )}
          <h2 id="quiz-title" className="mt-4 text-[1.75rem] sm:text-[2.3rem]">
            {quiz.title}
          </h2>
          <p className="mt-2 text-[0.98rem] text-white/70">
            <span className="mono text-white">{count}</span> Questions · Per-Question Timer · Instant Top 10 Board
          </p>
          <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap">
            <motion.div whileTap={{ scale: 0.98 }}>
              <Link to="/student?tab=quiz" className={`btn btn-lg w-full ${quiz.isLive ? 'btn-live' : 'btn-primary'}`}>
                <Radio className="h-4 w-4" />
                Enter Student Quiz
              </Link>
            </motion.div>
            <motion.div whileTap={{ scale: 0.98 }}>
              <a href="/admin" target="_blank" rel="noopener" className="btn btn-on-dark btn-lg w-full">
                Open Admin Switch (New Tab)
                <ExternalLink className="h-4 w-4" />
              </a>
            </motion.div>
          </div>
        </div>

        <div className="relative mt-8 rounded-2xl border border-white/10 bg-night/60 p-5 lg:mt-0">
          {quiz.resultsPublished && top.length > 0 ? (
            <>
              <p className="flex items-center gap-2 text-[0.85rem] font-semibold text-white/70">
                <Trophy className="h-4 w-4 text-amber" aria-hidden="true" />
                Published top 3
              </p>
              <ol className="mt-3 grid gap-2">
                {top.map((a, i) => (
                  <li key={a.id} className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-2">
                    <span className="mono w-5 text-[0.95rem] font-bold text-amber">{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate font-medium">{a.name}</span>
                    <span className="mono text-[0.88rem] text-white/70">
                      {a.score}/{a.total}
                    </span>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                ['Questions', count],
                ['Sec each', quiz.perQuestionSeconds],
                ['Submitted', quiz.attempts.length],
              ].map(([label, value]) => (
                <div key={label as string} className="rounded-xl bg-white/[0.05] px-2 py-3">
                  <dd className="mono text-[1.6rem] font-bold leading-none">{value}</dd>
                  <dt className="mt-1.5 text-[0.72rem] text-white/55">{label}</dt>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-4 text-[0.8rem] leading-relaxed text-white/50">Switch the quiz on in the Admin tab and watch this card and every student screen go live in the same second.</p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Tabbed hub: facilities, exam tracks, current affairs, jobs          */
/* ------------------------------------------------------------------ */

type HubTab = 'facilities' | 'tracks' | 'affairs' | 'jobs'
const hubTabs: HubTab[] = ['facilities', 'tracks', 'affairs', 'jobs']
const isHubTab = (v: string | null): v is HubTab => !!v && (hubTabs as string[]).includes(v)

const essentials = [
  { icon: AirVent, name: 'Air-conditioned halls', detail: 'Held at 24 °C, silent at every hour' },
  { icon: Wifi, name: '200 Mbps Wi-Fi', detail: 'Fibre line on power backup' },
  { icon: Plug, name: 'Power at every desk', detail: 'Twin sockets; USB in cabins' },
  { icon: Droplets, name: 'Chilled RO water', detail: 'Refilled through the night' },
  { icon: Lock, name: 'Personal lockers', detail: 'Steel, your own key, ₹150/month' },
  { icon: Cctv, name: 'CCTV and night warden', detail: 'Halls, entrance and parking' },
  { icon: Car, name: 'Parking inside the gate', detail: 'Two-wheeler stand, four cars' },
  { icon: Accessibility, name: 'Step-free entrance', detail: 'Ramp and accessible washroom' },
]

export function Hub() {
  const [params] = useSearchParams()
  const { key } = useLocation()
  const fromUrl = params.get('hub')
  const [tab, setTab] = useState<HubTab>(isHubTab(fromUrl) ? fromUrl : 'facilities')
  useEffect(() => {
    if (isHubTab(fromUrl)) setTab(fromUrl)
  }, [fromUrl, key])

  return (
    <section className="py-14 lg:py-20" aria-labelledby="hub">
      <div className="shell">
        <SectionHead id="hub" title="Inside the library" deck="What you get at the desk, the exams we prepare for, and the briefs and openings our desk publishes every day." />
        <SegmentedTabs
          id="home-hub"
          label="Library information"
          className="mt-6"
          value={tab}
          onChange={setTab}
          items={[
            { id: 'facilities', label: 'Facilities', icon: AirVent },
            { id: 'tracks', label: 'Exam Tracks', icon: BookOpenCheck },
            { id: 'affairs', label: 'Current Affairs', icon: Newspaper },
            { id: 'jobs', label: 'Govt Jobs', icon: Briefcase },
          ]}
        />
        <div className="mt-6" role="tabpanel">
          {tab === 'facilities' && <Facilities />}
          {tab === 'tracks' && <Tracks />}
          {tab === 'affairs' && <Affairs />}
          {tab === 'jobs' && <Jobs />}
        </div>
      </div>
    </section>
  )
}

function Facilities() {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
      <ul className="grid grid-cols-2 gap-3">
        {essentials.map(({ icon: Icon, name, detail }) => (
          <li key={name} className="card p-4">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-tint">
              <Icon className="h-[1.1rem] w-[1.1rem] text-brand" aria-hidden="true" />
            </span>
            <p className="mt-3 text-[0.92rem] font-semibold leading-snug">{name}</p>
            <p className="mt-0.5 text-[0.8rem] leading-snug text-ink-soft">{detail}</p>
          </li>
        ))}
      </ul>
      <figure className="card relative overflow-hidden p-0">
        <SmartImage src={imagery.night.src} alt={imagery.night.alt} className="aspect-[4/3] h-full w-full lg:aspect-auto" />
        <figcaption className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-xl bg-night/85 px-3.5 py-2.5 text-[0.85rem] text-white backdrop-blur">
          <Timer className="h-4 w-4 shrink-0 text-brand-glow" aria-hidden="true" />
          Night Scholar shift, 10 PM – 6 AM. {library.timings.silentHours}.
        </figcaption>
      </figure>
    </div>
  )
}

function Tracks() {
  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {examTracks.map((t) => (
          <li key={t.code} className="card flex gap-4 p-5">
            <span className="mono grid h-12 w-14 shrink-0 place-items-center rounded-xl bg-night text-[0.8rem] font-bold text-white">{t.code}</span>
            <div className="min-w-0">
              <p className="font-semibold leading-snug">{t.name}</p>
              <p className="text-[0.8rem] text-ink-soft">Conducted by {t.body}</p>
              <p className="mt-2 text-[0.86rem] leading-snug text-ink-soft">{t.note}</p>
            </div>
          </li>
        ))}
      </ul>
      <Link to="/student?tab=syllabus" className="link mt-5 inline-block text-[0.92rem] font-semibold">
        Tick off your syllabus and PYQs in the Student Portal
      </Link>
    </div>
  )
}

function Affairs() {
  const items = useDemo((s) => s.currentAffairs)
  const [open, setOpen] = useState<CurrentAffair | null>(null)
  const latest = [...items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6)
  return (
    <div>
      <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {latest.map((a) => (
          <li key={a.id}>
            <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => setOpen(a)} className="card flex h-full w-full flex-col p-5 text-left transition-shadow hover:shadow-[var(--shadow-lift)]">
              <span className="flex items-center justify-between gap-2">
                <CategoryTag>{a.category}</CategoryTag>
                <span className="mono text-[0.75rem] text-ink-soft">{formatDate(a.date, { day: 'numeric', month: 'short' })}</span>
              </span>
              <span className="mt-3 font-display text-[1.08rem] font-semibold leading-snug tracking-[-0.02em]">{a.title}</span>
              <span className="mt-2 line-clamp-2 text-[0.86rem] text-ink-soft">{a.summary}</span>
              <span className="mt-auto flex items-center gap-1 pt-4 text-[0.85rem] font-semibold text-brand">
                Read brief
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </motion.button>
          </li>
        ))}
      </ul>
      <AffairDrawer item={open} onClose={() => setOpen(null)} />
    </div>
  )
}

function Jobs() {
  const items = useDemo((s) => s.jobs)
  const [open, setOpen] = useState<JobOpening | null>(null)
  const list = [...items].sort((a, b) => a.lastDate.localeCompare(b.lastDate))
  return (
    <div>
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((j) => (
          <li key={j.id}>
            <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => setOpen(j)} className="card flex w-full items-center gap-4 p-4 text-left transition-shadow hover:shadow-[var(--shadow-lift)] sm:p-5">
              <span className="mono grid h-12 w-14 shrink-0 place-items-center rounded-xl bg-brand-tint text-center text-[0.68rem] font-bold leading-tight text-brand">{j.body.replace('WBPSC/', '')}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">{j.title}</span>
                <span className="block truncate text-[0.82rem] text-ink-soft">{j.organisation}</span>
                <span className="mt-2 flex flex-wrap items-center gap-2">
                  <DeadlineBadge lastDate={j.lastDate} />
                  <span className="text-[0.78rem] text-ink-soft">
                    <span className="mono font-semibold text-ink">{num(j.vacancies)}</span> posts
                  </span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
            </motion.button>
          </li>
        ))}
      </ul>
      <JobDrawer job={open} onClose={() => setOpen(null)} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Committee                                                           */
/* ------------------------------------------------------------------ */

export function Committee() {
  return (
    <section className="pb-16 lg:pb-24" aria-labelledby="committee">
      <div className="shell">
        <SectionHead id="committee" title="The people who run it" deck={`A volunteer committee from Burnpur and Asansol has kept the library open since ${library.established}.`} />
        <ul className="snap-row mt-7 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-3">
          {committee.map((m) => (
            <li key={m.id} className="w-[82%] sm:w-[60%] md:w-auto">
              <article className="card flex h-full flex-col overflow-hidden p-0">
                <SmartImage src={m.photo} alt={`Portrait of ${m.name}`} className="aspect-[5/4] w-full object-[50%_25%]" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="chip w-fit bg-brand-tint text-brand">{m.role}</p>
                  <h3 className="mt-3 text-[1.2rem]">{m.name}</h3>
                  <p className="text-[0.84rem] text-ink-soft">
                    {m.profession} · since <span className="mono">{m.since}</span>
                  </p>
                  <p className="mt-3 text-[0.9rem] leading-relaxed text-ink">{m.vision}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Wall of Selections                                                  */
/* ------------------------------------------------------------------ */

export function Selections() {
  const publishedAt = useDemo((s) => s.quiz.publishedAt)
  return (
    <section className="bg-night py-14 text-white lg:py-20" aria-labelledby="selections">
      <div className="shell">
        <SectionHead id="selections" dark title="Wall of Selections" deck="Members who sat at these desks and cleared their exams." />
        <ul className="snap-row mt-7 md:mx-0 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-3">
          {achievers.map((a) => (
            <li key={a.id} className="w-[78%] sm:w-[55%] md:w-auto">
              <article className="card-dark flex h-full gap-4 p-4">
                <SmartImage src={a.photo} alt={`Portrait of ${a.name}`} className="h-28 w-24 shrink-0 rounded-xl object-[50%_25%] sm:h-32 sm:w-28" />
                <div className="flex min-w-0 flex-col">
                  <p className="mono text-[0.75rem] font-semibold text-amber">
                    {a.exam} · {a.year}
                  </p>
                  <h3 className="mt-1 text-[1.08rem] leading-tight">{a.name}</h3>
                  <p className="text-[0.82rem] leading-snug text-white/65">{a.post}</p>
                  <p className="mt-auto pt-3 text-[0.8rem] leading-snug text-white/55">“{a.quote}”</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        {publishedAt && <p className="mt-6 text-[0.8rem] text-white/45">Latest quiz results published {relativeTime(publishedAt)}.</p>}
      </div>
    </section>
  )
}
