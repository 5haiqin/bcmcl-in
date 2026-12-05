import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpenCheck, Bookmark, CircleAlert, Flame, LayoutDashboard, ListChecks, Newspaper, Timer, Trophy, Zap } from 'lucide-react'
import { demoStudents, library, plans, seatZones, type DemoStudent } from '../../data/libraryConfig'
import { STUDENT_SESSION_KEY, activeQuestions, emptyProgress, rankAttempts, session, useDemo, useSessionValue } from '../../store/demoStore'
import { closingLabel, daysUntil, formatDate, ordinal } from '../../lib/format'
import { seatById } from '../../lib/seats'
import { GateFrame, PortalBar, PortalLayout } from '../../components/SiteChrome'
import { CrestMark } from '../../components/Crest'
import { PortraitPlate } from '../../components/PortraitPlate'
import { QuizArena } from './QuizArena'
import { FocusTimer, StreakBars, useStudyStats } from './FocusTimer'
import { Hub } from './Hub'
import { SyllabusPyq, syllabusPercent } from './SyllabusPyq'

type Tab = 'dashboard' | 'quiz' | 'timer' | 'affairs' | 'jobs' | 'syllabus'
const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'quiz', label: 'Live Quiz', icon: Zap },
  { id: 'timer', label: 'Focus Timer', icon: Timer },
  { id: 'affairs', label: 'Current Affairs & Jobs', icon: Newspaper },
  { id: 'syllabus', label: 'Syllabus & PYQ', icon: ListChecks },
]

export default function StudentPortal() {
  const studentId = useSessionValue(STUDENT_SESSION_KEY)
  const student = demoStudents.find((s) => s.id === studentId)

  useEffect(() => {
    document.title = student ? `${student.name} — BCMCL Student Portal` : 'Student Portal — BCMCL'
  }, [student])

  if (!student) {
    return (
      <PortalLayout bar={<PortalBar portal="student" />}>
        <StudentGate />
      </PortalLayout>
    )
  }
  return (
    <PortalLayout bar={<PortalBar portal="student" userLabel={`${student.name} · ${student.id}`} onSignOut={session.logoutStudent} />}>
      <StudentShell student={student} />
    </PortalLayout>
  )
}

/* ------------------------------------------------------------------ */
/* Login gate                                                          */
/* ------------------------------------------------------------------ */

function StudentGate() {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const match = demoStudents.find((s) => s.id.toLowerCase() === id.trim().toLowerCase())
    if (!match || match.password !== password) {
      setError('That Student ID and password do not match. Check the ID on your library card, or use a demo login.')
      return
    }
    session.loginStudent(match.id)
  }

  return (
    <GateFrame
      title="Student Portal"
      intro="Your membership card, the Saturday live quiz, a focus timer, current affairs and your syllabus tracker — all in one place."
      aside={
        <div className="rounded-md border border-rule-strong bg-alabaster p-6 sm:p-7">
          <h2 className="font-sans text-[1rem] font-semibold tracking-normal">1-Click Demo Student Login</h2>
          <p className="mt-1 text-[0.88rem] text-ink-soft">Sign in as one of three demo aspirants. Each has their own seat, progress and quiz entry.</p>
          <ul className="mt-5 grid gap-3">
            {demoStudents.map((s) => {
              const seat = seatById(s.seat)
              const zone = seatZones.find((z) => z.id === seat?.zone)
              return (
                <li key={s.id}>
                  <button type="button" onClick={() => session.loginStudent(s.id)} className="group flex w-full items-center gap-4 rounded-sm border border-rule-strong bg-paper p-3.5 text-left transition-colors hover:border-forest hover:bg-forest-tint/40">
                    <PortraitPlate name={s.name} className="h-14 w-12 shrink-0 rounded-sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {s.name} <span className="font-normal text-ink-soft">— {s.exam}</span>
                      </span>
                      <span className="mono block text-[0.75rem] text-ink-soft">
                        {s.id} · Desk {s.seat} · {zone?.name}
                      </span>
                    </span>
                    <span className="hidden items-center gap-1 text-[0.85rem] font-semibold text-forest sm:flex">
                      Sign in
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      }
    >
      <form onSubmit={submit} className="grid max-w-md gap-4" noValidate>
        <label className="block">
          <span className="label">Student ID</span>
          <input className="field mono" value={id} onChange={(e) => (setId(e.target.value), setError(''))} placeholder="BCM-24-0117" autoComplete="username" aria-invalid={!!error} />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input className="field" type="password" value={password} onChange={(e) => (setPassword(e.target.value), setError(''))} autoComplete="current-password" aria-invalid={!!error} />
        </label>
        {error && (
          <p role="alert" className="flex items-start gap-2 text-[0.88rem] text-live">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary">
            Sign in
          </button>
          <span className="text-[0.82rem] text-ink-soft">
            Demo: <span className="mono">BCM-24-0117</span> / <span className="mono">aritra@bcmcl</span>
          </span>
        </div>
      </form>
    </GateFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Shell & tabs                                                        */
/* ------------------------------------------------------------------ */

function StudentShell({ student }: { student: DemoStudent }) {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as Tab | null
  const tab: Tab = raw && ['dashboard', 'quiz', 'timer', 'affairs', 'jobs', 'syllabus'].includes(raw) ? raw : 'dashboard'
  const quizLive = useDemo((s) => s.quiz.isLive)
  const published = useDemo((s) => s.quiz.resultsPublished)

  const go = (t: Tab) => {
    setParams(t === 'dashboard' ? {} : { tab: t }, { replace: false })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeTab = tab === 'jobs' ? 'affairs' : tab

  return (
    <div className="shell py-8 sm:py-10">
      <nav aria-label="Student portal" className="scrollbar-none -mx-5 overflow-x-auto border-b border-rule px-5 md:mx-0 md:px-0">
        <ul className="flex min-w-max gap-1">
          {tabs.map(({ id, label, icon: Icon }) => {
            const on = activeTab === id
            return (
              <li key={id}>
                <button type="button" onClick={() => go(id)} aria-current={on ? 'page' : undefined} className={`relative flex items-center gap-2 px-3.5 py-3 text-[0.92rem] font-medium transition-colors ${on ? 'text-forest' : 'text-ink-soft hover:text-ink'}`}>
                  <Icon className="h-4 w-4" />
                  {label}
                  {id === 'quiz' && quizLive && <span className="live-dot ml-0.5" aria-label="Live now" />}
                  {id === 'quiz' && !quizLive && published && <span className="ml-0.5 h-2 w-2 rounded-full bg-ochre" aria-label="Results published" />}
                  {on && <span className="absolute inset-x-2 -bottom-px h-[2px] bg-forest" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-8">
        {tab === 'dashboard' && <Dashboard student={student} go={go} />}
        {tab === 'quiz' && <QuizArena student={student} />}
        {tab === 'timer' && <FocusTimer student={student} />}
        {(tab === 'affairs' || tab === 'jobs') && <Hub student={student} view={tab} onView={(v) => go(v)} />}
        {tab === 'syllabus' && <SyllabusPyq student={student} />}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Dashboard                                                           */
/* ------------------------------------------------------------------ */

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Still at it'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function LiveQuizBanner({ go, student }: { go: (t: Tab) => void; student: DemoStudent }) {
  const quiz = useDemo((s) => s.quiz)
  const mine = quiz.attempts.find((a) => a.studentId === student.id)
  const count = activeQuestions(quiz).length
  if (quiz.isLive && !mine) {
    return (
      <button type="button" onClick={() => go('quiz')} className="group flex w-full flex-col gap-3 rounded-md bg-live px-6 py-5 text-left text-white sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
        <span className="flex items-center gap-3">
          <span className="live-dot !bg-white" />
          <span>
            <span className="block text-[1.12rem] font-bold">LIVE NOW: 5-Minute Competitive Quiz</span>
            <span className="block text-[0.88rem] text-white/85">
              {quiz.title} · {count} questions · {quiz.perQuestionSeconds}s each
            </span>
          </span>
        </span>
        <span className="btn shrink-0 border-white bg-white text-live group-hover:bg-white/90">
          Enter Arena
          <ArrowRight className="h-4 w-4" />
        </span>
      </button>
    )
  }
  if (mine && quiz.resultsPublished) {
    return (
      <button type="button" onClick={() => go('quiz')} className="flex w-full flex-col gap-3 rounded-md border border-ochre/40 bg-ochre-tint px-6 py-5 text-left sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-3">
          <Trophy className="h-5 w-5 text-ochre" />
          <span>
            <span className="block text-[1.05rem] font-bold text-ink">Results are published</span>
            <span className="block text-[0.88rem] text-ink-soft">See your rank, the Top 10 and the answer key.</span>
          </span>
        </span>
        <span className="btn btn-primary shrink-0">View results</span>
      </button>
    )
  }
  if (mine) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-rule-strong bg-alabaster px-6 py-5" aria-live="polite">
        <span className="h-2.5 w-2.5 rounded-full bg-available" />
        <span className="text-[0.98rem]">
          <span className="font-semibold">Quiz submitted.</span> <span className="text-ink-soft">Waiting for the Quiz Master to publish results.</span>
        </span>
      </div>
    )
  }
  return (
    <button type="button" onClick={() => go('quiz')} className="flex w-full flex-col gap-3 rounded-md border border-rule-strong bg-alabaster px-6 py-5 text-left sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
      <span className="flex items-center gap-3">
        <span className="h-2.5 w-2.5 rounded-full bg-ink-faint" />
        <span>
          <span className="block text-[1.02rem] font-semibold">Quiz Offline — Waiting for Quiz Master</span>
          <span className="block text-[0.88rem] text-ink-soft">This banner turns red the moment the quiz goes live. No refresh needed.</span>
        </span>
      </span>
      <span className="btn btn-secondary btn-sm shrink-0">Open waiting room</span>
    </button>
  )
}

function MembershipCard({ student }: { student: DemoStudent }) {
  const seat = seatById(student.seat)
  const zone = seatZones.find((z) => z.id === seat?.zone)
  const plan = plans.find((p) => p.id === student.plan)
  const due = daysUntil(student.feeValidTill)
  // Deterministic bar pattern from the member ID, like a printed library barcode.
  const bars = useMemo(() => {
    const out: number[] = []
    for (const ch of student.id.replace(/\W/g, '')) {
      const c = ch.charCodeAt(0)
      out.push((c % 3) + 1, ((c >> 2) % 2) + 1)
    }
    return out
  }, [student.id])
  let x = 0
  return (
    <div className="relative overflow-hidden rounded-[10px] bg-forest p-6 text-alabaster shadow-[0_24px_50px_-28px_rgba(20,51,38,.9)]" aria-label="Digital membership card">
      <svg className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 opacity-[0.08]" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M7 45V20.5C7 11.4 14.6 4 24 4s17 7.4 17 16.5V45Z" fill="#FFFDF9" />
      </svg>
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CrestMark className="h-9 w-9 rounded-sm bg-alabaster/95 p-0.5" />
          <div className="leading-tight">
            <p className="font-display text-[1.05rem]">{library.shortName} Membership</p>
            <p className="text-[0.68rem] text-alabaster/65">Burnpur · Asansol</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2E7D55] px-2.5 py-1 text-[0.72rem] font-semibold">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          Active
        </span>
      </div>
      <div className="relative mt-6 flex items-end gap-4">
        <PortraitPlate name={student.name} className="h-[5.5rem] w-[4.6rem] shrink-0 rounded-sm" />
        <div className="min-w-0">
          <p className="font-display text-[1.55rem] leading-tight">{student.name}</p>
          <p className="mono mt-1 text-[0.85rem] text-[#E8C38F]">{student.id}</p>
          <p className="text-[0.78rem] text-alabaster/70">Preparing for {student.exam}</p>
        </div>
      </div>
      <dl className="relative mt-6 grid grid-cols-3 gap-3 border-t border-alabaster/15 pt-4">
        <div>
          <dt className="text-[0.68rem] text-alabaster/60">Seat</dt>
          <dd className="mono text-[1.3rem] font-semibold leading-tight">{student.seat}</dd>
          <dd className="text-[0.68rem] text-alabaster/60">{zone?.name}</dd>
        </div>
        <div>
          <dt className="text-[0.68rem] text-alabaster/60">Shift</dt>
          <dd className="text-[0.88rem] font-semibold leading-tight">{student.shiftLabel}</dd>
          <dd className="text-[0.68rem] text-alabaster/60">{plan?.name}</dd>
        </div>
        <div>
          <dt className="text-[0.68rem] text-alabaster/60">Fee valid till</dt>
          <dd className="mono text-[0.95rem] font-semibold leading-tight">{formatDate(student.feeValidTill, { day: 'numeric', month: 'short' })}</dd>
          <dd className={`text-[0.68rem] ${due <= 10 ? 'text-[#F0B989]' : 'text-alabaster/60'}`}>{due < 0 ? 'Fee overdue' : due === 0 ? 'Due today' : `Due in ${due} days`}</dd>
        </div>
      </dl>
      <div className="relative mt-5 flex items-end justify-between gap-4">
        <svg viewBox={`0 0 ${bars.reduce((a, b) => a + b + 1, 0)} 20`} className="h-8 w-44 text-alabaster/85" preserveAspectRatio="none" aria-hidden="true">
          {bars.map((w, i) => {
            const rect = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="20" fill="currentColor" /> : null
            x += w + 1
            return rect
          })}
        </svg>
        <p className="text-right text-[0.66rem] leading-snug text-alabaster/60">
          Member since
          <br />
          <span className="mono text-alabaster/85">{formatDate(student.memberSince, { month: 'short', year: 'numeric' })}</span>
        </p>
      </div>
    </div>
  )
}

function Tile({ icon: Icon, label, value, detail, onClick, children }: { icon: typeof Flame; label: string; value: string; detail: string; onClick: () => void; children?: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="group flex flex-col rounded-md border border-rule-strong bg-alabaster p-5 text-left transition-colors hover:border-forest">
      <span className="flex items-center gap-2 text-[0.82rem] font-medium text-ink-soft">
        <Icon className="h-4 w-4 text-ochre" />
        {label}
      </span>
      <span className="mono mt-3 text-[2rem] font-semibold leading-none">{value}</span>
      <span className="mt-1.5 text-[0.82rem] text-ink-soft">{detail}</span>
      {children && <span className="mt-4 block">{children}</span>}
    </button>
  )
}

function Dashboard({ student, go }: { student: DemoStudent; go: (t: Tab) => void }) {
  const progress = useDemo((s) => s.progress[student.id]) ?? emptyProgress()
  const quiz = useDemo((s) => s.quiz)
  const affairs = useDemo((s) => s.currentAffairs)
  const jobs = useDemo((s) => s.jobs)
  const stats = useStudyStats(student.id)
  const syl = syllabusPercent(progress.syllabus[student.syllabusKey], student.syllabusKey)

  const lastRank = useMemo(() => {
    const mine = quiz.attempts.find((a) => a.studentId === student.id)
    if (mine && quiz.resultsPublished) {
      const ranked = rankAttempts(quiz.attempts)
      return { rank: ranked.findIndex((a) => a.id === mine.id) + 1, of: ranked.length, title: quiz.title }
    }
    const h = progress.quizHistory[progress.quizHistory.length - 1]
    return h ? { rank: h.rank, of: h.participants, title: h.title } : null
  }, [quiz, progress.quizHistory, student.id])

  const saved = affairs.filter((a) => progress.bookmarksCA.includes(a.id))
  const savedJobs = jobs.filter((j) => progress.bookmarksJobs.includes(j.id))

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[0.9rem] text-ink-soft">{formatDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 className="mt-1 text-[2.3rem] sm:text-[2.8rem]">
          {greeting()}, {student.name.split(' ')[0]}.
        </h1>
      </div>

      <LiveQuizBanner go={go} student={student} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <MembershipCard student={student} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Tile icon={Flame} label="Daily study streak" value={`${stats.streak} days`} detail={`${(stats.today / 60).toFixed(1)} h today · ${(stats.week / 60).toFixed(1)} h this week`} onClick={() => go('timer')}>
            <StreakBars days={stats.days.slice(-10)} compact />
          </Tile>
          <Tile icon={BookOpenCheck} label="Syllabus completion" value={`${syl}%`} detail={`${student.syllabusKey} checklist`} onClick={() => go('syllabus')}>
            <span className="block h-2 overflow-hidden rounded-full bg-parchment">
              <span className="block h-full rounded-full bg-forest" style={{ width: `${syl}%` }} />
            </span>
          </Tile>
          <Tile icon={Bookmark} label="Bookmarked current affairs" value={String(saved.length)} detail={saved[0] ? saved[0].title : 'Bookmark briefs to revise them later'} onClick={() => go('affairs')} />
          <Tile icon={Trophy} label="Last quiz rank" value={lastRank ? ordinal(lastRank.rank) : '—'} detail={lastRank ? `of ${lastRank.of} · ${lastRank.title}` : 'Take part in Saturday’s quiz'} onClick={() => go('quiz')} />
        </div>
      </div>

      {savedJobs.length > 0 && (
        <section className="rounded-md border border-rule-strong bg-alabaster p-5" aria-labelledby="tracked-title">
          <div className="flex items-center justify-between gap-3">
            <h2 id="tracked-title" className="font-sans text-[0.98rem] font-semibold tracking-normal">
              Openings you are tracking
            </h2>
            <button type="button" className="link text-[0.86rem] font-semibold" onClick={() => go('jobs')}>
              All openings
            </button>
          </div>
          <ul className="mt-3 divide-y divide-rule">
            {savedJobs.map((j) => (
              <li key={j.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span>
                  <span className="mono mr-2 text-[0.72rem] font-semibold text-ochre">{j.body}</span>
                  <span className="font-medium">{j.title}</span>
                </span>
                <span className={`mono text-[0.8rem] ${daysUntil(j.lastDate) <= 7 ? 'text-live' : 'text-ink-soft'}`}>{closingLabel(j.lastDate)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
