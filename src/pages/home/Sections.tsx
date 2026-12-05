import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Accessibility,
  AirVent,
  Car,
  Cctv,
  Droplets,
  ExternalLink,
  GraduationCap,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Plug,
  Timer,
  Wifi,
} from 'lucide-react'
import { achievers, committee, examTracks, imagery, library, newspapers, pastQuizzes, shifts, type CurrentAffair, type JobOpening } from '../../data/libraryConfig'
import { activeQuestions, useDemo } from '../../store/demoStore'
import { formatDate, num } from '../../lib/format'
import { SmartImage } from '../../components/SmartImage'
import { PortraitPlate } from '../../components/PortraitPlate'
import { AffairDrawer, CategoryTag, DeadlineBadge, JobDrawer } from '../../components/Briefs'
import { directionsLink, mapsLink, whatsappLink } from '../../components/SiteChrome'
import { SectionHeading } from './HeroAndSeats'

/* ------------------------------------------------------------------ */
/* Facilities                                                          */
/* ------------------------------------------------------------------ */

function ShiftDial() {
  // Angles: 0h at top, clockwise.
  const arc = (from: number, to: number, r: number) => {
    const span = ((to - from + 24) % 24 || 24) / 24
    const a0 = (from / 24) * Math.PI * 2 - Math.PI / 2
    const a1 = a0 + span * Math.PI * 2
    const large = span > 0.5 ? 1 : 0
    return `M${100 + r * Math.cos(a0)} ${100 + r * Math.sin(a0)}A${r} ${r} 0 ${large} 1 ${100 + r * Math.cos(a1)} ${100 + r * Math.sin(a1)}`
  }
  const bands = [
    { from: 6, to: 12, color: '#1B4332', label: 'Morning' },
    { from: 12, to: 18, color: '#3F7A5C', label: 'Afternoon' },
    { from: 18, to: 22, color: '#A85324', label: 'Evening' },
    { from: 22, to: 6, color: '#181A18', label: 'Night Scholar' },
  ]
  return (
    <svg viewBox="0 0 200 200" className="h-44 w-44 shrink-0 sm:h-48 sm:w-48" role="img" aria-label="Twenty-four hour dial showing the four shifts">
      <circle cx="100" cy="100" r="88" fill="none" stroke="#DED7C9" strokeWidth="14" />
      {bands.map((b) => (
        <path key={b.label} d={arc(b.from, b.to, 88)} fill="none" stroke={b.color} strokeWidth="14" />
      ))}
      {/* cabin ring: always on */}
      <circle cx="100" cy="100" r="70" fill="none" stroke="#A85324" strokeWidth="2" strokeDasharray="1 3.2" />
      {Array.from({ length: 24 }).map((_, h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2
        return <line key={h} x1={100 + 62 * Math.cos(a)} y1={100 + 62 * Math.sin(a)} x2={100 + (h % 6 === 0 ? 55 : 58) * Math.cos(a)} y2={100 + (h % 6 === 0 ? 55 : 58) * Math.sin(a)} stroke="#525752" strokeWidth=".8" />
      })}
      {[0, 6, 12, 18].map((h) => {
        const a = (h / 24) * Math.PI * 2 - Math.PI / 2
        return (
          <text key={h} x={100 + 45 * Math.cos(a)} y={100 + 45 * Math.sin(a) + 3.5} textAnchor="middle" fontSize="10" fill="#525752" style={{ fontFamily: 'var(--font-mono)' }}>
            {String(h).padStart(2, '0')}
          </text>
        )
      })}
      <text x="100" y="106" textAnchor="middle" fontSize="22" fill="#181A18" style={{ fontFamily: 'var(--font-display)' }}>
        24×7
      </text>
    </svg>
  )
}

const essentials = [
  { icon: Wifi, name: 'High-speed fibre Wi-Fi', detail: '200 Mbps line with power backup, so mock tests never drop' },
  { icon: Plug, name: 'Power at every desk', detail: 'Twin sockets under hall desks; USB charging in cabins' },
  { icon: Lock, name: 'Personal lockers', detail: 'Steel lockers with your own key, ₹150 a month' },
  { icon: Droplets, name: 'Chilled RO water', detail: 'Filtered and chilled, refilled through the night' },
  { icon: Cctv, name: '24×7 CCTV security', detail: 'Covering halls, entrance and parking; night warden on duty' },
  { icon: Car, name: 'Dedicated parking', detail: library.parking },
  { icon: Accessibility, name: 'Wheelchair-accessible entrance', detail: library.accessibility },
  { icon: AirVent, name: 'Air-conditioned silent halls', detail: 'Hall and cabins held at 24 °C; silence kept at every hour' },
]

export function Facilities() {
  return (
    <section id="facilities" aria-labelledby="facilities-title" className="border-b border-rule bg-parchment/60 py-16 sm:py-20">
      <div className="shell">
        <SectionHeading
          id="facilities-title"
          title="Built for long hours of serious study"
          deck="A reading room, not a lending library. Bring your own books; we provide the quiet, the desk, the light and everything around them."
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          <figure className="relative overflow-hidden rounded-md border border-rule-strong bg-alabaster lg:col-span-7 lg:row-span-2">
            <SmartImage src={imagery.facilityHall.src} alt={imagery.facilityHall.alt} className="h-72 w-full sm:h-96 lg:h-full lg:min-h-[30rem]" fallbackLabel="The Quiet Study Hall" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 via-ink/40 to-transparent p-5 pt-16 text-alabaster sm:p-7 sm:pt-24">
              <p className="font-display text-[1.6rem] leading-tight sm:text-[2rem]">Silence is the first facility.</p>
              <p className="mt-2 max-w-md text-[0.95rem] text-alabaster/85">Phones on silent, conversations in the lobby. The hall stays quiet at 3 PM and at 3 AM.</p>
            </figcaption>
          </figure>

          <div className="flex flex-col gap-5 rounded-md border border-rule-strong bg-alabaster p-6 sm:flex-row sm:items-center lg:col-span-5">
            <ShiftDial />
            <div>
              <h3 className="text-[1.5rem]">Open 24×7, in five ways</h3>
              <ul className="mt-3 space-y-1.5 text-[0.9rem]">
                {shifts.map((s, i) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 border-b border-rule pb-1.5 last:border-0">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: ['#1B4332', '#3F7A5C', '#A85324', '#181A18', 'transparent'][i], border: i === 4 ? '1.5px dashed #A85324' : undefined }}
                        aria-hidden="true"
                      />
                      {s.label}
                    </span>
                    <span className="mono text-[0.76rem] text-ink-soft">{s.hours}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-md border border-rule-strong bg-alabaster p-6 lg:col-span-5">
            <h3 className="text-[1.5rem]">Daily papers and magazines</h3>
            <p className="mt-1 text-[0.9rem] text-ink-soft">Laid out in the Reading Bay by 6:30 every morning.</p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5">
              {newspapers.map((n) => (
                <li key={n} className="font-display text-[1.08rem] italic text-forest">
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="mt-4 grid gap-px overflow-hidden rounded-md border border-rule-strong bg-rule sm:grid-cols-2 xl:grid-cols-4">
          {essentials.map(({ icon: Icon, name, detail }) => (
            <li key={name} className="flex gap-3.5 bg-alabaster p-5">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-forest" strokeWidth={1.6} />
              <div>
                <p className="text-[0.95rem] font-semibold leading-snug">{name}</p>
                <p className="mt-1 text-[0.85rem] leading-snug text-ink-soft">{detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Exam tracks & quiz spotlight                                        */
/* ------------------------------------------------------------------ */

export function ExamsAndQuiz() {
  const quiz = useDemo((s) => s.quiz)
  const questions = activeQuestions(quiz)
  const live = quiz.isLive
  const submissions = quiz.attempts.filter((a) => !a.seeded).length

  return (
    <section id="exams" aria-labelledby="exams-title" className="border-b border-rule py-16 sm:py-20">
      <div className="shell">
        <SectionHeading id="exams-title" title="Six exam tracks, one shared discipline" deck="Members sit together by exam, so the aspirant beside you is working towards the same paper. Each track keeps its own PYQ binders and mentor hour." />

        <ul className="mt-10 grid gap-px overflow-hidden rounded-md border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {examTracks.map((t) => (
            <li key={t.code} className="bg-paper p-6">
              <div className="flex items-center gap-3">
                <span className="mono rounded-sm border-[1.5px] border-forest px-2 py-0.5 text-[0.82rem] font-bold text-forest">{t.code}</span>
                <span className="text-[0.8rem] text-ink-soft">{t.body}</span>
              </div>
              <p className="mt-3 font-display text-[1.35rem] leading-snug">{t.name}</p>
              <p className="mt-1.5 text-[0.9rem] text-ink-soft">{t.note}</p>
            </li>
          ))}
        </ul>

        {/* Quiz spotlight */}
        <div id="quiz" className="mt-14 grid overflow-hidden rounded-md bg-forest text-alabaster lg:grid-cols-[1.25fr_1fr]">
          <div className="p-7 sm:p-10">
            <p className="flex items-center gap-2 text-[0.85rem] text-alabaster/70">
              <Timer className="h-4 w-4 text-[#E3A06A]" />
              Every Saturday, 7:30 PM
            </p>
            <h2 className="mt-3 text-[2.2rem] text-alabaster sm:text-[2.8rem]">The 5-Minute Live Competitive Quiz</h2>
            <p className="mt-4 max-w-xl text-[1.02rem] leading-relaxed text-alabaster/80">
              Eight questions, a strict timer on each, and a ranked result the same evening. It is the fastest way to find out what you actually know before the exam does.
            </p>
            <ol className="mt-8 grid gap-5 sm:grid-cols-3">
              {[
                ['The Quiz Master opens the switch', 'Every waiting member’s screen unlocks at the same moment.'],
                ['Answer against the clock', 'Each question has its own countdown. When it hits zero, the next one appears.'],
                ['Ranks and certificates', 'Results are published together. The top three receive a printable merit certificate.'],
              ].map(([t, d], i) => (
                <li key={t} className="border-t border-alabaster/20 pt-4">
                  <span className="mono text-[0.78rem] text-[#E3A06A]">Step {i + 1}</span>
                  <p className="mt-1 font-semibold leading-snug">{t}</p>
                  <p className="mt-1 text-[0.86rem] leading-snug text-alabaster/70">{d}</p>
                </li>
              ))}
            </ol>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/student?tab=quiz" className="btn border-alabaster bg-alabaster text-forest hover:bg-white">
                <GraduationCap className="h-4 w-4" />
                Open Student Quiz Arena
              </Link>
              <a href="/admin?tab=quiz" target="_blank" rel="noopener" className="btn border-alabaster/40 text-alabaster hover:border-alabaster hover:bg-forest-deep">
                Open Admin Control Panel (New Tab)
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="relative border-t border-alabaster/15 bg-forest-deep p-7 sm:p-10 lg:border-l lg:border-t-0">
            <p className="text-[0.85rem] text-alabaster/60">This week’s quiz</p>
            <p className="mt-1 font-display text-[1.6rem] leading-tight">{quiz.title}</p>
            <div className="mt-5 flex items-center gap-3 rounded-sm border border-alabaster/15 bg-forest px-4 py-3" aria-live="polite">
              {live ? (
                <>
                  <span className="live-dot" />
                  <span className="font-semibold">Live now — the arena is open</span>
                </>
              ) : quiz.resultsPublished ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#E3A06A]" />
                  <span className="font-semibold">Results published</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-alabaster/40" />
                  <span className="font-semibold text-alabaster/85">Waiting for the Quiz Master</span>
                </>
              )}
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-alabaster/15 pt-6">
              <div>
                <dt className="text-[0.75rem] text-alabaster/60">Questions</dt>
                <dd className="mono mt-1 text-[1.5rem] font-semibold">{questions.length}</dd>
              </div>
              <div>
                <dt className="text-[0.75rem] text-alabaster/60">Per question</dt>
                <dd className="mono mt-1 text-[1.5rem] font-semibold">{quiz.perQuestionSeconds}s</dd>
              </div>
              <div>
                <dt className="text-[0.75rem] text-alabaster/60">Submitted</dt>
                <dd className="mono mt-1 text-[1.5rem] font-semibold">{quiz.attempts.length}</dd>
              </div>
            </dl>
            <div className="mt-6 border-t border-alabaster/15 pt-5">
              <p className="text-[0.75rem] text-alabaster/60">Last week · {pastQuizzes[0].title}</p>
              <p className="mt-1 text-[0.95rem]">
                Topper <span className="font-semibold">{pastQuizzes[0].topper}</span> with <span className="mono">{pastQuizzes[0].topScore}</span>, among{' '}
                <span className="mono">{pastQuizzes[0].participants}</span> members
              </p>
            </div>
            <p className="mt-5 text-[0.82rem] leading-relaxed text-alabaster/60">
              {submissions > 0 ? `${submissions} member${submissions > 1 ? 's' : ''} joined from the portal this session. ` : ''}
              This panel updates live as the Quiz Master works in the admin tab.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Current affairs & job openings                                      */
/* ------------------------------------------------------------------ */

export function Updates() {
  const affairs = useDemo((s) => s.currentAffairs)
  const jobs = useDemo((s) => s.jobs)
  const [affair, setAffair] = useState<CurrentAffair | null>(null)
  const [job, setJob] = useState<JobOpening | null>(null)

  return (
    <section id="updates" aria-labelledby="updates-title" className="border-b border-rule py-16 sm:py-20">
      <div className="shell">
        <SectionHeading
          id="updates-title"
          title="Today at the notice board"
          deck="Exam-tagged current affairs briefs written by our mentors, and government vacancies that are open now. Updated from the front desk every morning."
          aside={
            <Link to="/student?tab=affairs" className="btn btn-secondary btn-sm self-start md:self-auto">
              Full archive in the Student Portal
            </Link>
          }
        />

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <div>
            <h3 className="flex items-baseline justify-between border-b-2 border-ink pb-2 font-sans text-[0.95rem] font-semibold tracking-normal">
              Current affairs briefs
              <span className="mono text-[0.75rem] font-normal text-ink-soft">{affairs.length} briefs</span>
            </h3>
            <ul className="divide-y divide-rule">
              {affairs.slice(0, 5).map((a, i) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setAffair(a)} className="group grid w-full gap-1.5 py-5 text-left">
                    <span className="flex flex-wrap items-center gap-2 text-[0.78rem] text-ink-soft">
                      <CategoryTag>{a.category}</CategoryTag>
                      <span className="mono">{formatDate(a.date, { day: 'numeric', month: 'short' })}</span>
                      <span className="mono text-ink-faint">{a.exams.join(' / ')}</span>
                    </span>
                    <span className={`font-display leading-snug group-hover:text-forest ${i === 0 ? 'text-[1.6rem]' : 'text-[1.25rem]'}`}>{a.title}</span>
                    {i === 0 && <span className="line-clamp-2 text-[0.95rem] text-ink-soft">{a.summary}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div id="openings" className="scroll-mt-28">
            <h3 className="flex items-baseline justify-between border-b-2 border-ink pb-2 font-sans text-[0.95rem] font-semibold tracking-normal">
              Active government job openings
              <span className="mono text-[0.75rem] font-normal text-ink-soft">{jobs.length} open</span>
            </h3>
            <ul className="divide-y divide-rule">
              {jobs.map((j) => (
                <li key={j.id}>
                  <button type="button" onClick={() => setJob(j)} className="group flex w-full items-start justify-between gap-4 py-4 text-left">
                    <span className="min-w-0">
                      <span className="mono text-[0.72rem] font-semibold text-ochre">{j.body}</span>
                      <span className="mt-0.5 block font-semibold leading-snug group-hover:text-forest">{j.title}</span>
                      <span className="mt-1 block text-[0.84rem] text-ink-soft">
                        <span className="mono text-ink">{num(j.vacancies)}</span> posts · {j.qualification.split(';')[0]}
                      </span>
                    </span>
                    <DeadlineBadge lastDate={j.lastDate} />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[0.8rem] text-ink-soft">Sample notices for demonstration. Confirm dates on the official website before applying.</p>
          </div>
        </div>
      </div>
      <AffairDrawer item={affair} onClose={() => setAffair(null)} />
      <JobDrawer job={job} onClose={() => setJob(null)} />
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Founders & governing committee                                      */
/* ------------------------------------------------------------------ */

export function Committee() {
  const year = new Date().getFullYear()
  const [founder, ...others] = committee
  return (
    <section id="committee" aria-labelledby="committee-title" className="border-b border-rule bg-alabaster py-16 sm:py-24">
      <div className="shell">
        <SectionHeading
          id="committee-title"
          title="The people who keep the lamp lit"
          deck="BCMCL is run by a voluntary governing committee of teachers, doctors and former aspirants from Burnpur and Asansol. They give their evenings so that others can give their best."
        />

        <article className="mt-12 grid gap-8 border-y border-rule py-10 md:grid-cols-[minmax(0,15rem)_1fr] md:gap-12 lg:grid-cols-[17rem_1fr]">
          <PortraitPlate name={founder.name} photo={founder.photo} tone="forest" className="aspect-[5/6] w-full max-w-[15rem] rounded-sm md:max-w-none" />
          <div className="flex flex-col justify-center">
            <p className="text-[0.88rem] text-ink-soft">
              {founder.role} · <span className="mono">since {founder.since}</span> · {year - founder.since} years of service
            </p>
            <h3 className="mt-1 text-[2rem] sm:text-[2.4rem]">{founder.name}</h3>
            <blockquote className="mt-5 max-w-3xl border-l-2 border-ochre pl-5 font-display text-[1.35rem] italic leading-snug text-ink sm:text-[1.6rem]" style={{ fontVariationSettings: '"opsz" 72' }}>
              “{founder.vision}”
            </blockquote>
            <p className="mt-4 text-[0.9rem] text-ink-soft">{founder.profession}</p>
          </div>
        </article>

        <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((m) => (
            <li key={m.id} className="flex gap-5 border-b border-rule py-8">
              <PortraitPlate name={m.name} photo={m.photo} className="h-28 w-24 shrink-0 rounded-sm" />
              <div className="min-w-0">
                <p className="text-[0.8rem] font-semibold text-forest">{m.role}</p>
                <h3 className="mt-0.5 text-[1.35rem] leading-tight">{m.name}</h3>
                <p className="mono mt-1 text-[0.72rem] text-ink-soft">
                  Since {m.since} · {year - m.since} yrs
                </p>
                <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-soft">“{m.vision}”</p>
              </div>
            </li>
          ))}
          <li className="flex flex-col justify-center border-b border-rule py-8">
            <p className="font-display text-[1.35rem] leading-snug">Patrons and well-wishers</p>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-soft">
              BCMCL runs on member fees and the quiet generosity of Burnpur’s families. Books, desks and fans donated in memory of loved ones carry their names on a brass plate in the lobby.
            </p>
            <a href={`tel:${library.phoneTel}`} className="link mt-3 text-[0.9rem] font-semibold">
              Speak to the Secretary
            </a>
          </li>
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Wall of selections — honours board                                  */
/* ------------------------------------------------------------------ */

export function Selections() {
  const sorted = [...achievers].sort((a, b) => b.year - a.year)
  const [featured, setFeatured] = useState(sorted[0].id)
  const current = sorted.find((a) => a.id === featured)!
  return (
    <section id="selections" aria-labelledby="selections-title" className="border-b border-rule py-16 sm:py-20">
      <div className="shell">
        <SectionHeading
          id="selections-title"
          title="Wall of Selections"
          deck="Members who studied at these desks and cleared their exams. Their names go on the honours board in the lobby, the way school boards have always done it."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="overflow-hidden rounded-md border-[6px] border-[#3B2A1E] bg-[#1F3A2C] p-1 shadow-[inset_0_0_0_1px_rgba(227,160,106,.35)]">
            <div className="rounded-sm border border-[#E3A06A]/40 px-4 py-6 sm:px-8">
              <p className="text-center font-display text-[1.35rem] text-[#E8C38F] sm:text-[1.6rem]" style={{ fontVariationSettings: '"opsz" 72' }}>
                Honours Board
              </p>
              <p className="text-center text-[0.75rem] text-[#E8C38F]/70">{library.name}</p>
              <table className="mt-5 w-full text-left">
                <caption className="sr-only">Members selected in competitive examinations</caption>
                <thead>
                  <tr className="border-b border-[#E3A06A]/30 text-[0.72rem] text-[#E8C38F]/70">
                    <th scope="col" className="py-2 pr-3 font-medium">Year</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Name</th>
                    <th scope="col" className="hidden py-2 pr-3 font-medium sm:table-cell">Examination</th>
                    <th scope="col" className="py-2 font-medium">Post</th>
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((a) => (
                    <tr
                      key={a.id}
                      className={`cursor-pointer border-b border-[#E3A06A]/15 transition-colors last:border-0 ${a.id === featured ? 'bg-[#E3A06A]/12' : 'hover:bg-[#E3A06A]/8'}`}
                      onClick={() => setFeatured(a.id)}
                    >
                      <td className="mono py-2.5 pr-3 text-[0.82rem] text-[#E8C38F]">{a.year}</td>
                      <td className="py-2.5 pr-3">
                        <button type="button" onClick={() => setFeatured(a.id)} className="text-left font-display text-[1.05rem] text-[#F4E4C8] hover:underline sm:text-[1.12rem]" aria-pressed={a.id === featured}>
                          {a.name}
                        </button>
                        <span className="block text-[0.72rem] text-[#E8C38F]/70 sm:hidden">{a.exam}</span>
                      </td>
                      <td className="hidden py-2.5 pr-3 text-[0.85rem] text-[#E8C38F]/85 sm:table-cell">{a.exam}</td>
                      <td className="py-2.5 text-[0.85rem] text-[#F4E4C8]/85">{a.post}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <figure className="flex flex-col justify-between rounded-md border border-rule-strong bg-alabaster p-7" aria-live="polite">
            <p className="mb-5 text-[0.8rem] text-ink-soft">Select a name on the board to read their story.</p>
            <div className="flex-1">
              <PortraitPlate name={current.name} photo={current.photo} className="h-24 w-20 rounded-sm" />
              <blockquote className="mt-6 font-display text-[1.45rem] italic leading-snug" style={{ fontVariationSettings: '"opsz" 60' }}>
                “{current.quote}”
              </blockquote>
            </div>
            <figcaption className="mt-6 border-t border-rule pt-4 text-[0.9rem]">
              <span className="font-semibold">{current.name}</span>
              <span className="block text-ink-soft">
                {current.exam} {current.year} · {current.post}
              </span>
              <span className="mono mt-1 block text-[0.75rem] text-ink-soft">Studied: {current.shift} shift</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Visit                                                               */
/* ------------------------------------------------------------------ */

function LocatorMap() {
  return (
    <svg viewBox="0 0 400 260" className="h-full w-full" role="img" aria-label="Sketch map: BCMCL beside Purania Talaw near Narsingh Bandh, Burnpur">
      <rect width="400" height="260" fill="#EFEAE0" />
      <defs>
        <pattern id="loc-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#C9BFAC" strokeOpacity=".4" strokeWidth=".6" />
        </pattern>
      </defs>
      <rect width="400" height="260" fill="url(#loc-grid)" />
      {/* roads */}
      <path d="M-10 190C80 170 150 175 230 150S350 90 410 70" fill="none" stroke="#FFFDF9" strokeWidth="14" />
      <path d="M-10 190C80 170 150 175 230 150S350 90 410 70" fill="none" stroke="#C9BFAC" strokeWidth="1" strokeDasharray="6 6" />
      <path d="M150 -10C160 60 170 120 180 270" fill="none" stroke="#FFFDF9" strokeWidth="10" />
      {/* pond */}
      <path d="M215 60c30-18 78-10 92 14 12 22-8 46-40 50-34 4-66-8-70-30-2-14 6-26 18-34Z" fill="#CFE0D6" stroke="#1B4332" strokeOpacity=".35" />
      <text x="262" y="92" textAnchor="middle" fontSize="11" fill="#1B4332" style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
        Purania Talaw
      </text>
      <text x="40" y="208" fontSize="9.5" fill="#525752" style={{ fontFamily: 'var(--font-mono)' }}>
        Narsingh Bandh Rd
      </text>
      <text x="300" y="136" fontSize="9.5" fill="#525752" style={{ fontFamily: 'var(--font-mono)' }}>
        to Burnpur
      </text>
      {/* pin */}
      <g transform="translate(200 128)">
        <circle r="18" fill="#1B4332" fillOpacity=".12" />
        <path d="M0 6C-9-4-11-8-11-12a11 11 0 0 1 22 0c0 4-2 8-11 18Z" fill="#1B4332" transform="translate(0 -6)" />
        <circle cy="-18" r="4" fill="#FFFDF9" />
      </g>
      <text x="216" y="132" fontSize="12" fill="#181A18" fontWeight="600" style={{ fontFamily: 'var(--font-sans)' }}>
        BCMCL
      </text>
    </svg>
  )
}

export function Visit() {
  const [showMap, setShowMap] = useState(false)
  const message = `Hello BCMCL, I would like to know about seat availability and admission at ${library.shortName}, Burnpur.`
  return (
    <section id="visit" aria-labelledby="visit-title" className="py-16 sm:py-20">
      <div className="shell grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <h2 id="visit-title" className="text-[2.25rem] sm:text-[2.9rem]">
            Visit the library
          </h2>
          <address className="mt-5 not-italic">
            <p className="font-display text-[1.45rem] leading-snug">
              {library.address.street},
              <br />
              {library.address.locality},
              <br />
              {library.address.state} – <span className="mono text-[1.2rem]">{library.address.pin}</span>
            </p>
            <p className="mt-3 text-[0.95rem] text-ink-soft">{library.address.landmark}.</p>
          </address>

          <dl className="mt-8 divide-y divide-rule border-y border-rule text-[0.95rem]">
            {[
              ['Reading halls', library.timings.headline],
              ['Front desk', library.timings.desk.replace('Front desk staffed ', '')],
              ['Accessibility', library.accessibility],
              ['Parking', library.parking],
            ].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="text-ink-soft">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <MessageCircle className="h-4 w-4" />
              Ask on WhatsApp
            </a>
            <a href={`tel:${library.phoneTel}`} className="btn btn-secondary">
              <Phone className="h-4 w-4" />
              Call {library.phoneDisplay}
            </a>
            <Link to="/admission" className="btn btn-ghost">
              Book a seat online
            </Link>
          </div>
        </div>

        <div className="self-start overflow-hidden rounded-md border border-rule-strong bg-alabaster">
          <div className="relative aspect-[16/11] w-full border-b border-rule">
            {showMap ? (
              <iframe
                title={`Map of ${library.name}`}
                src={`https://www.google.com/maps?q=${library.geo.lat},${library.geo.lng}&z=16&output=embed`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <button type="button" onClick={() => setShowMap(true)} className="group absolute inset-0 text-left" aria-label="Load the interactive Google map">
                <LocatorMap />
                <span className="absolute bottom-3 right-3 rounded-sm border border-rule-strong bg-alabaster px-3 py-1.5 text-[0.82rem] font-semibold text-ink shadow-sm group-hover:border-forest">
                  Load interactive map
                </span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="flex items-center gap-2 text-[0.85rem] text-ink-soft">
              <MapPin className="h-4 w-4 text-ochre" />
              <span className="mono">
                {library.geo.lat.toFixed(5)}° N, {library.geo.lng.toFixed(5)}° E
              </span>
            </p>
            <div className="flex gap-2">
              <a href={mapsLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                Open in Google Maps
              </a>
              <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                <Navigation className="h-4 w-4" />
                Directions
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
