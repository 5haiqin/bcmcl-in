import { useEffect, useMemo, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpenCheck, Bookmark, IdCard, ListChecks, Newspaper, Radio, Trophy } from 'lucide-react'
import { demoStudents, type DemoStudent } from '../../data/libraryConfig'
import { activeQuestions, emptyProgress, rankAttempts, session, useActiveStudent, useDemo } from '../../store/demoStore'
import { formatDate, ordinal } from '../../lib/format'
import { PortalBar, PortalLayout } from '../../components/SiteChrome'
import { SegmentedTabs } from '../../components/SegmentedTabs'
import { MemberCard } from '../../components/MemberCard'
import { QuizArena } from './QuizArena'
import { FocusTimer } from './FocusTimer'
import { Hub } from './Hub'
import { SyllabusPyq, syllabusPercent } from './SyllabusPyq'

type Tab = 'pass' | 'quiz' | 'hub' | 'syllabus'
const tabIds: Tab[] = ['pass', 'quiz', 'hub', 'syllabus']

export default function StudentPortal() {
  const student = useActiveStudent()

  useEffect(() => {
    document.title = `${student.name} — BCMCL Student Portal`
  }, [student.name])

  return (
    <PortalLayout
      bar={
        <PortalBar
          title="Student Portal"
          right={
            <>
              <div className="hidden md:block">
                <Switcher id="switcher-wide" active={student} />
              </div>
              <QuizPill />
            </>
          }
          below={<Switcher id="switcher-phone" active={student} fill />}
        />
      }
    >
      <StudentShell key={student.id} student={student} />
    </PortalLayout>
  )
}

/* ------------------------------------------------------------------ */
/* Top bar: one-tap student switcher and quiz status                   */
/* ------------------------------------------------------------------ */

function Switcher({ id, active, fill = false }: { id: string; active: DemoStudent; fill?: boolean }) {
  const members = useDemo((s) => s.members)
  // The three demo aspirants, plus the pass this browser issued most recently.
  const mine = members.find((m) => m.id === session.read('bcmcl:my-pass'))
  const people = mine ? [...demoStudents, mine] : [...demoStudents]
  if (!people.some((p) => p.id === active.id)) people.push(active)
  return (
    <SegmentedTabs
      id={id}
      label="View the portal as"
      tone="dark"
      fill={fill}
      value={active.id}
      onChange={(v) => session.switchStudent(v)}
      items={people.map((p) => ({ id: p.id, label: p.name.split(' ')[0] + (p === mine ? ' (you)' : '') }))}
    />
  )
}

function QuizPill() {
  const quiz = useDemo((s) => s.quiz)
  const tone = quiz.isLive ? 'bg-live text-white' : quiz.resultsPublished ? 'bg-amber text-white' : 'bg-white/10 text-white/75'
  return (
    <Link to="/student?tab=quiz" className={`chip min-h-9 px-3 py-1.5 text-[0.78rem] ${tone}`} aria-live="polite">
      {quiz.isLive ? <span className="h-2 w-2 animate-[live-pulse_1.6s_ease-out_infinite] rounded-full bg-white" aria-hidden="true" /> : <Radio className="h-3.5 w-3.5" aria-hidden="true" />}
      {quiz.isLive ? 'Quiz LIVE' : quiz.resultsPublished ? 'Results out' : 'Quiz offline'}
    </Link>
  )
}

/* ------------------------------------------------------------------ */
/* Tabs                                                                */
/* ------------------------------------------------------------------ */

function StudentShell({ student }: { student: DemoStudent }) {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as Tab | null
  const tab: Tab = raw && tabIds.includes(raw) ? raw : 'pass'
  const view = params.get('view') === 'jobs' ? 'jobs' : 'affairs'
  const quizLive = useDemo((s) => s.quiz.isLive)

  const go = (t: Tab, extra: Record<string, string> = {}) => setParams(t === 'pass' ? {} : { tab: t, ...extra })

  return (
    <div className="shell py-5 sm:py-8">
      <SegmentedTabs
        id="student-tabs"
        label="Student portal"
        fill
        className="sm:w-fit"
        value={tab}
        onChange={(t) => go(t)}
        items={[
          { id: 'pass', label: 'Pass & Focus', short: 'Pass', icon: IdCard },
          { id: 'quiz', label: 'Live Quiz', short: 'Quiz', icon: Radio, badge: quizLive ? <span className="live-dot block" aria-label="Live now" /> : undefined },
          { id: 'hub', label: 'Affairs & Jobs', short: 'Affairs', icon: Newspaper },
          { id: 'syllabus', label: 'Syllabus & PYQ', short: 'PYQ', icon: ListChecks },
        ]}
      />

      <div className="mt-6">
        {tab === 'pass' && <PassAndFocus student={student} go={go} />}
        {tab === 'quiz' && <QuizArena student={student} />}
        {tab === 'hub' && <Hub student={student} view={view} onView={(v) => go('hub', { view: v })} />}
        {tab === 'syllabus' && <SyllabusPyq student={student} />}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Pass & Focus                                                        */
/* ------------------------------------------------------------------ */

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'Still at it'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function QuizBanner({ student, go }: { student: DemoStudent; go: (t: Tab) => void }) {
  const quiz = useDemo((s) => s.quiz)
  const mine = quiz.attempts.find((a) => a.studentId === student.id)
  const count = activeQuestions(quiz).length
  const hot = quiz.isLive && !mine

  let tone = 'card'
  let icon: ReactNode = <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-ink-faint" />
  let title = 'Quiz offline'
  let detail = 'This card turns red the moment the Quiz Master switches it on.'
  let cta = 'Waiting room'

  if (hot) {
    tone = 'rounded-2xl bg-live text-white shadow-[var(--shadow-lift)]'
    icon = <span className="h-2.5 w-2.5 shrink-0 animate-[live-pulse_1.6s_ease-out_infinite] rounded-full bg-white" />
    title = 'LIVE NOW: Saturday quiz'
    detail = `${count} questions · ${quiz.perQuestionSeconds}s each`
    cta = 'Enter quiz'
  } else if (mine && quiz.resultsPublished) {
    tone = 'rounded-2xl border border-amber/40 bg-amber-tint'
    icon = <Trophy className="h-5 w-5 shrink-0 text-amber" />
    title = 'Results are published'
    detail = 'See your rank, the Top 10 and the answer key.'
    cta = 'Results'
  } else if (mine) {
    icon = <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />
    title = 'Quiz submitted'
    detail = 'Waiting for the Quiz Master to publish results.'
    cta = 'Open'
  }

  return (
    <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => go('quiz')} className={`flex w-full items-center gap-3 p-4 text-left ${tone}`} aria-live="polite">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug">{title}</span>
        <span className={`block text-[0.82rem] ${hot ? 'text-white/85' : 'text-ink-soft'}`}>{detail}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1 text-[0.85rem] font-semibold">
        {cta}
        <ArrowRight className="h-4 w-4" />
      </span>
    </motion.button>
  )
}

function Tile({ icon: Icon, label, value, onClick }: { icon: typeof Trophy; label: string; value: string; onClick: () => void }) {
  return (
    <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={onClick} className="card flex flex-col p-3.5 text-left transition-shadow hover:shadow-[var(--shadow-lift)] sm:p-4">
      <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
      <span className="mono mt-2 text-[1.35rem] font-bold leading-none tracking-[-0.03em]">{value}</span>
      <span className="mt-1 text-[0.74rem] leading-tight text-ink-soft">{label}</span>
    </motion.button>
  )
}

function PassAndFocus({ student, go }: { student: DemoStudent; go: (t: Tab, extra?: Record<string, string>) => void }) {
  const progress = useDemo((s) => s.progress[student.id]) ?? emptyProgress()
  const quiz = useDemo((s) => s.quiz)
  const syl = syllabusPercent(progress.syllabus[student.syllabusKey], student.syllabusKey)

  const lastRank = useMemo(() => {
    const mine = quiz.attempts.find((a) => a.studentId === student.id)
    if (mine && quiz.resultsPublished) return rankAttempts(quiz.attempts).findIndex((a) => a.id === mine.id) + 1
    return progress.quizHistory[progress.quizHistory.length - 1]?.rank ?? null
  }, [quiz, progress.quizHistory, student.id])

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,24rem)_1fr] lg:items-start">
      <div className="grid gap-4">
        <div>
          <p className="text-[0.85rem] text-ink-soft">{formatDate(Date.now(), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="mt-0.5 text-[1.9rem] sm:text-[2.3rem]">
            {greeting()}, {student.name.split(' ')[0]}.
          </h1>
        </div>
        <MemberCard student={student} />
        <QuizBanner student={student} go={go} />
        <div className="grid grid-cols-3 gap-2.5">
          <Tile icon={BookOpenCheck} label={`${student.syllabusKey} syllabus`} value={`${syl}%`} onClick={() => go('syllabus')} />
          <Tile icon={Bookmark} label="Saved briefs" value={String(progress.bookmarksCA.length)} onClick={() => go('hub')} />
          <Tile icon={Trophy} label="Last quiz rank" value={lastRank ? ordinal(lastRank) : '—'} onClick={() => go('quiz')} />
        </div>
      </div>
      <FocusTimer student={student} />
    </div>
  )
}
