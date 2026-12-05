import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Award, CheckCircle2, ChevronDown, Clock, Eye, EyeOff, Hourglass, Lock, Printer, Radio, Trophy, XCircle } from 'lucide-react'
import { pastQuizzes, type DemoStudent, type QuizQuestion } from '../../data/libraryConfig'
import { actions, activeQuestions, rankAttempts, session, useDemo, type QuizAttempt } from '../../store/demoStore'
import { formatDate, formatDuration, ordinal } from '../../lib/format'
import { Leaderboard, accuracyOf } from '../../components/Leaderboard'
import { Certificate } from '../../components/Certificate'
import { toast } from '../../components/Toaster'

interface RunState {
  quizId: string
  questions: QuizQuestion[]
  perQ: number
  index: number
  answers: (number | null)[]
  spent: number[]
  selected: number | null
  questionStartedAt: number
  startedAt: number
}

const runKey = (studentId: string) => `bcmcl:quiz-run:${studentId}`

function loadRun(studentId: string, quizId: string): RunState | null {
  try {
    const raw = session.read(runKey(studentId))
    if (!raw) return null
    const run = JSON.parse(raw) as RunState
    return run.quizId === quizId ? run : null
  } catch {
    return null
  }
}

function saveRun(studentId: string, run: RunState | null) {
  try {
    if (run) sessionStorage.setItem(runKey(studentId), JSON.stringify(run))
    else sessionStorage.removeItem(runKey(studentId))
  } catch {
    /* ignore */
  }
}

const letters = ['A', 'B', 'C', 'D']

export function QuizArena({ student }: { student: DemoStudent }) {
  const quiz = useDemo((s) => s.quiz)
  const history = useDemo((s) => s.progress[student.id]?.quizHistory)
  const questions = activeQuestions(quiz)
  const myAttempt = quiz.attempts.find((a) => a.studentId === student.id)
  const [run, setRunState] = useState<RunState | null>(() => loadRun(student.id, quiz.id))

  const setRun = useCallback(
    (next: RunState | null) => {
      setRunState(next)
      saveRun(student.id, next)
    },
    [student.id],
  )

  // A reset by the Quiz Master starts a new session: drop any stale run.
  useEffect(() => {
    if (run && run.quizId !== quiz.id) setRun(null)
  }, [quiz.id, run, setRun])

  const start = () => {
    if (!quiz.isLive || !questions.length) return
    const now = Date.now()
    setRun({
      quizId: quiz.id,
      questions: questions.map((q) => ({ ...q })),
      perQ: quiz.perQuestionSeconds,
      index: 0,
      answers: [],
      spent: [],
      selected: null,
      questionStartedAt: now,
      startedAt: now,
    })
  }

  const finish = useCallback(
    (final: RunState) => {
      const score = final.questions.reduce((n, q, i) => n + (final.answers[i] === q.answer ? 1 : 0), 0)
      const attempted = final.answers.filter((a) => a !== null && a !== undefined).length
      const timeTakenSec = Math.round(final.spent.reduce((a, b) => a + b, 0))
      actions.submitAttempt({
        studentId: student.id,
        name: student.name,
        exam: student.exam,
        score,
        total: final.questions.length,
        attempted,
        timeTakenSec,
        answers: final.answers,
        questionIds: final.questions.map((q) => q.id),
      })
      setRun(null)
      toast('Responses submitted', { detail: 'The Quiz Master can see your entry now.' })
    },
    [student, setRun],
  )

  if (run) return <ExamScreen run={run} setRun={setRun} finish={finish} quizTitle={quiz.title} entryClosed={!quiz.isLive} />
  if (myAttempt && quiz.resultsPublished) return <Results student={student} attempt={myAttempt} />
  if (myAttempt) return <AwaitingPublish attempt={myAttempt} />
  if (quiz.resultsPublished) return <Results student={student} />
  return (
    <Lobby
      live={quiz.isLive}
      title={quiz.title}
      category={quiz.category}
      count={questions.length}
      perQ={quiz.perQuestionSeconds}
      onStart={start}
      history={history ?? []}
    />
  )
}

/* ------------------------------------------------------------------ */
/* State 1 & 2a — waiting room / ready to start                        */
/* ------------------------------------------------------------------ */

function Lobby({
  live,
  title,
  category,
  count,
  perQ,
  onStart,
  history,
}: {
  live: boolean
  title: string
  category: string
  count: number
  perQ: number
  onStart: () => void
  history: { sessionId: string; title: string; date: number; score: number; total: number; rank: number; participants: number }[]
}) {
  const totalSec = count * perQ
  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className={`overflow-hidden rounded-md border ${live ? 'border-live/40' : 'border-rule-strong'} bg-alabaster`}>
        <div className={`flex items-center gap-3 px-6 py-3 text-[0.9rem] font-semibold ${live ? 'bg-live text-white' : 'bg-parchment text-ink-soft'}`} aria-live="polite">
          {live ? (
            <>
              <span className="live-dot !bg-white" />
              LIVE NOW — the Quiz Master has opened the arena
            </>
          ) : (
            <>
              <Radio className="h-4 w-4 animate-pulse text-ochre motion-reduce:animate-none" />
              Waiting for the Quiz Master to turn on the switch…
            </>
          )}
        </div>
        <div className="p-6 sm:p-8">
          <p className="text-[0.85rem] text-ink-soft">{category}</p>
          <h2 className="mt-1 text-[2rem] sm:text-[2.4rem]">{title}</h2>
          <dl className="mt-6 grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-rule bg-rule">
            {[
              ['Questions', String(count)],
              ['Per question', `${perQ}s`],
              ['At most', formatDuration(totalSec)],
            ].map(([k, v]) => (
              <div key={k} className="bg-paper px-4 py-3">
                <dt className="text-[0.75rem] text-ink-soft">{k}</dt>
                <dd className="mono mt-0.5 text-[1.4rem] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-7 font-sans text-[0.95rem] font-semibold tracking-normal">Rules</h3>
          <ul className="mt-2 space-y-1.5 text-[0.92rem] text-ink-soft">
            <li>Each question has its own countdown. When it reaches zero, the next question appears.</li>
            <li>You cannot go back to a previous question.</li>
            <li>Ranks are decided by score, then by total time taken.</li>
            <li>The top three receive a printable Certificate of Merit.</li>
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={onStart} disabled={!live || !count} className={`btn ${live ? 'btn-live' : 'btn-secondary'} min-w-[12rem]`}>
              {live ? 'Start Quiz' : (
                <>
                  <Lock className="h-4 w-4" />
                  Start Quiz
                </>
              )}
            </button>
            <p className="text-[0.85rem] text-ink-soft">{live ? 'Your timer starts as soon as you press Start.' : 'This button unlocks the moment the switch is turned on. No need to refresh.'}</p>
          </div>
        </div>
      </div>

      <aside className="rounded-md border border-rule-strong bg-alabaster p-6">
        <h3 className="font-sans text-[0.95rem] font-semibold tracking-normal">Past quizzes</h3>
        <ul className="mt-3 divide-y divide-rule">
          {history
            .slice()
            .reverse()
            .map((h) => (
              <li key={h.sessionId + h.date} className="py-3">
                <p className="font-semibold leading-snug">{h.title}</p>
                <p className="mt-0.5 text-[0.84rem] text-ink-soft">
                  {formatDate(h.date)} · you scored <span className="mono text-ink">{h.score}/{h.total}</span>, ranked <span className="mono text-ink">{ordinal(h.rank)}</span> of {h.participants}
                </p>
              </li>
            ))}
          {pastQuizzes.map((p) => (
            <li key={p.id} className="py-3">
              <p className="leading-snug">{p.title}</p>
              <p className="mt-0.5 text-[0.84rem] text-ink-soft">
                {formatDate(p.date)} · topper {p.topper} ({p.topScore}) · {p.participants} members
              </p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* State 2 — exam mode                                                 */
/* ------------------------------------------------------------------ */

function ExamScreen({
  run,
  setRun,
  finish,
  quizTitle,
  entryClosed,
}: {
  run: RunState
  setRun: (r: RunState | null) => void
  finish: (r: RunState) => void
  quizTitle: string
  entryClosed: boolean
}) {
  const [now, setNow] = useState(Date.now())
  const runRef = useRef(run)
  runRef.current = run
  const finishing = useRef(false)

  const q = run.questions[run.index]
  const total = run.questions.length
  const remaining = Math.max(0, run.perQ - (now - run.questionStartedAt) / 1000)

  const advance = useCallback(() => {
    const r = runRef.current
    if (finishing.current) return
    const t = Date.now()
    const spentHere = Math.min(r.perQ, Math.max(0, (t - r.questionStartedAt) / 1000))
    const answers = [...r.answers]
    const spent = [...r.spent]
    answers[r.index] = r.selected
    spent[r.index] = spentHere
    if (r.index + 1 >= r.questions.length) {
      finishing.current = true
      finish({ ...r, answers, spent })
      return
    }
    const next = { ...r, answers, spent, index: r.index + 1, selected: null, questionStartedAt: t }
    runRef.current = next
    setRun(next)
  }, [finish, setRun])

  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      const r = runRef.current
      if ((t - r.questionStartedAt) / 1000 >= r.perQ) advance()
    }, 150)
    return () => window.clearInterval(id)
  }, [advance])

  const select = useCallback(
    (i: number) => {
      const next = { ...runRef.current, selected: i }
      runRef.current = next
      setRun(next)
    },
    [setRun],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const k = e.key.toUpperCase()
      const idx = ['1', '2', '3', '4'].indexOf(k) >= 0 ? ['1', '2', '3', '4'].indexOf(k) : letters.indexOf(k)
      if (idx >= 0) {
        e.preventDefault()
        select(idx)
      } else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault()
        advance()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [select, advance])

  const pctLeft = (remaining / run.perQ) * 100
  const urgent = remaining <= 5
  const isLast = run.index + 1 === total

  return (
    <div className="mx-auto max-w-3xl">
      {entryClosed && <p className="mb-4 rounded-sm border border-ochre/30 bg-ochre-tint px-4 py-2.5 text-[0.88rem] text-ochre">The Quiz Master has closed entry for new members. Finish your attempt — it will still be counted.</p>}
      <div className="overflow-hidden rounded-md border border-rule-strong bg-alabaster">
        <div className="flex items-center justify-between gap-4 border-b border-rule px-5 py-3 sm:px-7">
          <p className="truncate text-[0.88rem] text-ink-soft">{quizTitle}</p>
          <p className="mono shrink-0 text-[0.9rem] font-semibold">
            Question {run.index + 1} of {total}
          </p>
        </div>
        <div className="h-1.5 w-full bg-parchment" role="progressbar" aria-label="Time left for this question" aria-valuemin={0} aria-valuemax={run.perQ} aria-valuenow={Math.ceil(remaining)}>
          <div className={`h-full transition-[width] duration-150 ease-linear ${urgent ? 'bg-live' : 'bg-forest'}`} style={{ width: `${pctLeft}%` }} />
        </div>
        <div className="px-5 py-7 sm:px-9 sm:py-9">
          <div className="flex items-start justify-between gap-6">
            <p className="text-[0.82rem] font-semibold text-ochre">{q.topic}</p>
            <p className={`mono flex items-center gap-1.5 text-[2.2rem] font-semibold leading-none tabular-nums ${urgent ? 'text-live' : 'text-ink'}`} aria-live="off">
              <Clock className="h-5 w-5" />
              {Math.ceil(remaining)}
              <span className="text-[1rem] text-ink-soft">s</span>
            </p>
          </div>
          <h2 className="mt-3 text-[1.55rem] leading-snug sm:text-[1.9rem]" style={{ fontVariationSettings: '"opsz" 40' }}>
            {q.question}
          </h2>
          <div className="mt-7 grid gap-3" role="radiogroup" aria-label="Answer options">
            {q.options.map((opt, i) => {
              const on = run.selected === i
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => select(i)}
                  className={`flex items-center gap-4 rounded-sm border px-4 py-3.5 text-left text-[1.02rem] transition-colors ${on ? 'border-forest bg-forest text-alabaster' : 'border-rule-strong bg-paper hover:border-forest hover:bg-forest-tint/50'}`}
                >
                  <span className={`mono grid h-8 w-8 shrink-0 place-items-center rounded-sm border text-[0.85rem] font-bold ${on ? 'border-alabaster/50 text-alabaster' : 'border-rule-strong text-ink-soft'}`}>{letters[i]}</span>
                  {opt}
                </button>
              )
            })}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-1.5" aria-hidden="true">
              {run.questions.map((_, i) => (
                <span key={i} className={`h-1.5 w-6 rounded-full ${i < run.index ? 'bg-forest' : i === run.index ? 'bg-ochre' : 'bg-rule'}`} />
              ))}
            </div>
            <button type="button" onClick={advance} className={`btn ${run.selected === null ? 'btn-secondary' : 'btn-primary'} min-w-[10rem]`}>
              {isLast ? (run.selected === null ? 'Skip and submit' : 'Submit quiz') : run.selected === null ? 'Skip question' : 'Next question'}
            </button>
          </div>
          <p className="mt-4 text-[0.78rem] text-ink-soft">Keyboard: press A–D or 1–4 to choose, Enter to continue.</p>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* State 3 — submitted, awaiting publish                               */
/* ------------------------------------------------------------------ */

function AwaitingPublish({ attempt }: { attempt: QuizAttempt }) {
  return (
    <div className="mx-auto max-w-2xl rounded-md border border-rule-strong bg-alabaster p-8 text-center sm:p-12">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-forest-tint">
        <CheckCircle2 className="h-7 w-7 text-forest" />
      </span>
      <h2 className="mt-5 text-[2rem]">Responses submitted</h2>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">Waiting for the Quiz Master to publish results. Your rank, the leaderboard and the answer key will appear here on their own.</p>
      <dl className="mx-auto mt-8 grid max-w-sm grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule bg-rule text-left">
        <div className="bg-paper px-4 py-3">
          <dt className="text-[0.75rem] text-ink-soft">Answered</dt>
          <dd className="mono text-[1.3rem] font-semibold">
            {attempt.attempted} of {attempt.total}
          </dd>
        </div>
        <div className="bg-paper px-4 py-3">
          <dt className="text-[0.75rem] text-ink-soft">Time taken</dt>
          <dd className="mono text-[1.3rem] font-semibold">{formatDuration(attempt.timeTakenSec)}</dd>
        </div>
      </dl>
      <p className="mt-8 flex items-center justify-center gap-2 text-[0.88rem] text-ink-soft" aria-live="polite">
        <Hourglass className="h-4 w-4 animate-pulse text-ochre motion-reduce:animate-none" />
        Listening for the Quiz Master…
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* State 4 — results, leaderboard, answer key, certificate             */
/* ------------------------------------------------------------------ */

function Results({ student, attempt }: { student: DemoStudent; attempt?: QuizAttempt }) {
  const quiz = useDemo((s) => s.quiz)
  const ranked = useMemo(() => rankAttempts(quiz.attempts), [quiz.attempts])
  const rank = attempt ? ranked.findIndex((a) => a.id === attempt.id) + 1 : 0
  const [showKey, setShowKey] = useState(false)
  const [preview, setPreview] = useState(false)
  const isTopper = rank > 0 && rank <= 3
  const reviewQuestions = attempt?.questionIds ? attempt.questionIds.map((id) => quiz.questions.find((q) => q.id === id)).filter(Boolean) as QuizQuestion[] : activeQuestions(quiz)

  return (
    <div className="space-y-6">
      {attempt ? (
        <div className="grid overflow-hidden rounded-md border border-rule-strong bg-alabaster md:grid-cols-[auto_1fr]">
          <div className={`flex flex-col items-center justify-center px-10 py-8 ${isTopper ? 'bg-forest text-alabaster' : 'bg-parchment'}`}>
            <p className={`text-[0.8rem] ${isTopper ? 'text-alabaster/70' : 'text-ink-soft'}`}>Your rank</p>
            <p className="mono text-[4rem] font-semibold leading-none">{rank}</p>
            <p className={`mt-1 text-[0.85rem] ${isTopper ? 'text-alabaster/80' : 'text-ink-soft'}`}>of {ranked.length}</p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 text-[0.85rem] font-semibold text-available">
              <Award className="h-4 w-4" />
              Results published by the Quiz Master
            </p>
            <h2 className="mt-1 text-[1.8rem] sm:text-[2.1rem]">{isTopper ? `Well done — ${ordinal(rank)} place this week.` : 'Here is how you did this week.'}</h2>
            <dl className="mt-5 grid grid-cols-3 gap-px overflow-hidden rounded-sm border border-rule bg-rule">
              {[
                ['Score', `${attempt.score}/${attempt.total}`],
                ['Accuracy', `${accuracyOf(attempt).toFixed(1)}%`],
                ['Time taken', formatDuration(attempt.timeTakenSec)],
              ].map(([k, v]) => (
                <div key={k} className="bg-paper px-4 py-3">
                  <dt className="text-[0.75rem] text-ink-soft">{k}</dt>
                  <dd className="mono mt-0.5 text-[1.35rem] font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      ) : (
        <div className="rounded-md border border-rule-strong bg-alabaster p-6">
          <h2 className="text-[1.7rem]">Results are out</h2>
          <p className="mt-1 text-ink-soft">You did not take part in this quiz. The leaderboard and answer key are below for your revision.</p>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[1.35fr_1fr]">
        <section className="rounded-md border border-rule-strong bg-alabaster p-6" aria-labelledby="lb-title">
          <h3 id="lb-title" className="flex items-center gap-2 text-[1.45rem]">
            <Trophy className="h-5 w-5 text-ochre" />
            Official Top 10
          </h3>
          <div className="mt-4">
            <Leaderboard ranked={ranked} limit={10} highlightId={student.id} caption="Top 10 leaderboard" />
          </div>
        </section>

        <section className="rounded-md border border-rule-strong bg-alabaster p-6" aria-labelledby="key-title">
          <button type="button" className="flex w-full items-center justify-between gap-3 text-left" onClick={() => setShowKey((v) => !v)} aria-expanded={showKey}>
            <h3 id="key-title" className="text-[1.45rem]">
              Answer key &amp; explanations
            </h3>
            <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${showKey ? 'rotate-180' : ''}`} />
          </button>
          {!showKey && <p className="mt-2 text-[0.9rem] text-ink-soft">{reviewQuestions.length} questions with the correct option and a short explanation.</p>}
          {showKey && (
            <ol className="mt-4 divide-y divide-rule">
              {reviewQuestions.map((q, i) => {
                const mine = attempt?.answers?.[i]
                const correct = mine === q.answer
                return (
                  <li key={q.id} className="py-4">
                    <p className="text-[0.78rem] text-ink-soft">
                      Q{i + 1} · {q.topic}
                    </p>
                    <p className="mt-1 font-semibold leading-snug">{q.question}</p>
                    <p className="mt-2 flex items-start gap-2 text-[0.9rem] text-available">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      {letters[q.answer]}. {q.options[q.answer]}
                    </p>
                    {attempt && !correct && (
                      <p className="mt-1 flex items-start gap-2 text-[0.9rem] text-live">
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        {mine === null || mine === undefined ? 'Not answered' : `Your answer: ${letters[mine]}. ${q.options[mine]}`}
                      </p>
                    )}
                    <p className="mt-2 text-[0.88rem] text-ink-soft">{q.explanation}</p>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>

      <section className="rounded-md border border-rule-strong bg-parchment/60 p-6" aria-labelledby="cert-title">
        <div className="flex flex-wrap items-center justify-between gap-4 print-hide">
          <div>
            <h3 id="cert-title" className="text-[1.45rem]">
              Certificate of Merit
            </h3>
            <p className="text-[0.9rem] text-ink-soft">{isTopper ? 'You finished in the top three. Print your certificate below.' : 'Awarded to the top three each week.'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!isTopper && (
              <button type="button" className="btn btn-ghost btn-sm text-ink-soft" onClick={() => setPreview((v) => !v)} aria-pressed={preview}>
                {preview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {preview ? 'Hide preview' : 'Preview Topper Certificate'}
              </button>
            )}
            {(isTopper || preview) && (
              <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print certificate
              </button>
            )}
          </div>
        </div>
        {(isTopper || preview) && (
          <div className="mt-6">
            <Certificate
              name={student.name}
              memberId={student.id}
              rank={isTopper ? rank : 1}
              quizTitle={quiz.title}
              date={attempt?.submittedAt ?? Date.now()}
              score={isTopper && attempt ? attempt.score : ranked[0]?.score ?? 8}
              total={attempt?.total ?? ranked[0]?.total ?? 8}
              accuracy={isTopper && attempt ? accuracyOf(attempt) : ranked[0] ? accuracyOf(ranked[0]) : 100}
              specimen={!isTopper}
            />
          </div>
        )}
      </section>
    </div>
  )
}
