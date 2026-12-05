import { useEffect, useMemo, useState } from 'react'
import { Megaphone, RotateCcw, ShieldAlert, Users } from 'lucide-react'
import { quizDefaults } from '../../data/libraryConfig'
import { actions, activeQuestions, rankAttempts, useDemo } from '../../store/demoStore'
import { formatTime } from '../../lib/format'
import { Leaderboard, accuracyOf } from '../../components/Leaderboard'
import { toast } from '../../components/Toaster'

function MasterSwitch({ live, onToggle }: { live: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={live}
      aria-label="Master quiz switch"
      onClick={onToggle}
      className={`group relative h-[4.5rem] w-[10.5rem] shrink-0 rounded-full border-2 p-1.5 transition-colors duration-200 ${live ? 'border-live bg-live' : 'border-rule-strong bg-parchment'} shadow-[inset_0_3px_8px_rgba(24,26,24,.18)]`}
    >
      <span className={`mono absolute inset-y-0 flex items-center text-[0.95rem] font-bold tracking-[0.08em] transition-all ${live ? 'left-5 text-white' : 'right-5 text-ink-soft'}`}>{live ? 'LIVE' : 'OFF'}</span>
      <span
        className={`relative block h-full w-[3.6rem] rounded-full border bg-alabaster shadow-[0_4px_10px_rgba(24,26,24,.28),inset_0_-3px_0_rgba(24,26,24,.08)] transition-transform duration-200 ease-[cubic-bezier(.3,1.4,.5,1)] group-active:scale-95 ${live ? 'translate-x-[5.95rem] border-white' : 'translate-x-0 border-rule-strong'}`}
      >
        <span className={`absolute inset-0 m-auto h-2.5 w-2.5 rounded-full ${live ? 'bg-live' : 'bg-ink-faint'}`} />
      </span>
    </button>
  )
}

export function QuizControl() {
  const quiz = useDemo((s) => s.quiz)
  const ranked = useMemo(() => rankAttempts(quiz.attempts), [quiz.attempts])
  const questions = activeQuestions(quiz)
  const liveEntries = quiz.attempts.filter((a) => !a.seeded).length
  const [limit, setLimit] = useState<5 | 10>(5)
  const [title, setTitle] = useState(quiz.title)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => setTitle(quiz.title), [quiz.title])

  const stats = useMemo(() => {
    if (!ranked.length) return { participants: 0, avg: 0, high: 0, total: questions.length, topAcc: 0 }
    const avg = ranked.reduce((a, b) => a + b.score, 0) / ranked.length
    return {
      participants: ranked.length,
      avg,
      high: Math.max(...ranked.map((a) => a.score)),
      total: ranked[0].total,
      topAcc: Math.max(...ranked.map(accuracyOf)),
    }
  }, [ranked, questions.length])

  const toggleLive = () => {
    if (!quiz.isLive && !questions.length) {
      toast('Add or activate at least one question first', { tone: 'info' })
      return
    }
    actions.setQuizLive(!quiz.isLive)
    toast(quiz.isLive ? 'Quiz closed for new entries' : 'Quiz is LIVE', { detail: quiz.isLive ? 'Members already answering can still finish.' : 'Every waiting student can start now.' })
  }

  const commitTitle = () => {
    const t = title.trim()
    if (t && t !== quiz.title) {
      actions.updateQuizConfig({ title: t })
      toast('Quiz title saved')
    } else setTitle(quiz.title)
  }

  return (
    <div className="space-y-6">
      {/* Master switch */}
      <section className={`overflow-hidden rounded-md border ${quiz.isLive ? 'border-live/40' : 'border-rule-strong'} bg-alabaster`} aria-labelledby="switch-title">
        <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10">
          <MasterSwitch live={quiz.isLive} onToggle={toggleLive} />
          <div>
            <h2 id="switch-title" className="text-[1.9rem] leading-tight">
              Master Quiz Switch
            </h2>
            <p className="mt-1 text-[0.95rem] text-ink-soft" aria-live="polite">
              {quiz.isLive ? (
                <>
                  <span className="font-semibold text-live">Live</span> since <span className="mono">{quiz.liveSince ? formatTime(quiz.liveSince) : '—'}</span>. Students can start the quiz right now.
                </>
              ) : (
                'Off. Students see the waiting room. Turn it on to unlock “Start Quiz” in every open Student Portal.'
              )}
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-sm border border-rule bg-paper px-5 py-4">
            <Users className="h-6 w-6 text-forest" />
            <div>
              <p className="mono text-[2rem] font-semibold leading-none" aria-live="polite">
                {quiz.attempts.length}
              </p>
              <p className="mt-1 text-[0.76rem] text-ink-soft">
                submissions · <span className="text-ochre">{liveEntries} live</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
        {/* Configuration */}
        <section className="min-w-0 rounded-md border border-rule-strong bg-alabaster p-6" aria-labelledby="cfg-title">
          <h2 id="cfg-title" className="text-[1.5rem]">
            Quiz configuration
          </h2>
          <div className="mt-5 grid gap-4">
            <label className="block">
              <span className="label">Quiz title</span>
              <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} onBlur={commitTitle} onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget.blur(), e.preventDefault())} />
            </label>
            <label className="block">
              <span className="label">Exam category</span>
              <select className="field" value={quiz.category} onChange={(e) => (actions.updateQuizConfig({ category: e.target.value }), toast('Category saved'))}>
                {[...new Set([quiz.category, ...quizDefaults.categories])].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className="label">Per-question timer</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Seconds per question">
                {quizDefaults.timerChoices.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={quiz.perQuestionSeconds === s}
                    onClick={() => (actions.updateQuizConfig({ perQuestionSeconds: s }), toast(`Timer set to ${s} seconds per question`))}
                    className={`mono min-w-[3.6rem] rounded-sm border px-3 py-2 text-[0.92rem] font-semibold transition-colors ${quiz.perQuestionSeconds === s ? 'border-forest bg-forest text-alabaster' : 'border-rule-strong bg-paper hover:border-ink'}`}
                  >
                    {s}s
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[0.82rem] text-ink-soft">
                {questions.length} active questions × {quiz.perQuestionSeconds}s = at most <span className="mono">{Math.floor((questions.length * quiz.perQuestionSeconds) / 60)}m {String((questions.length * quiz.perQuestionSeconds) % 60).padStart(2, '0')}s</span>.
                {quiz.isLive && ' Changes apply to members who start after now.'}
              </p>
            </fieldset>
          </div>
        </section>

        {/* Publish & reset */}
        <section className="flex min-w-0 flex-col rounded-md border border-rule-strong bg-alabaster p-6" aria-labelledby="pub-title">
          <h2 id="pub-title" className="text-[1.5rem]">
            Results
          </h2>
          <p className="mt-1 text-[0.9rem] text-ink-soft">
            {quiz.resultsPublished ? 'Published. Students can see their rank, the Top 10, the answer key and certificates.' : 'Hidden from students until you publish. Ranks update live below as entries arrive.'}
          </p>
          <button
            type="button"
            onClick={() => {
              actions.setResultsPublished(!quiz.resultsPublished)
              toast(quiz.resultsPublished ? 'Results withdrawn' : 'Results published to the Student Portal')
            }}
            aria-pressed={quiz.resultsPublished}
            className={`btn mt-5 w-full py-3.5 text-[1rem] ${quiz.resultsPublished ? 'btn-secondary' : 'btn-primary'}`}
          >
            <Megaphone className="h-5 w-5" />
            {quiz.resultsPublished ? 'Withdraw Results' : 'Publish Results to Student Portal'}
          </button>
          <dl className="mt-5 grid gap-2 text-[0.88rem]">
            {[
              ['Quiz', quiz.isLive ? 'Live — taking entries' : 'Off — waiting room'],
              ['Questions', `${questions.length} active · ${quiz.perQuestionSeconds}s each`],
              ['Entries', `${liveEntries} live · ${quiz.attempts.length - liveEntries} pre-loaded`],
              ['Results', quiz.resultsPublished && quiz.publishedAt ? `Published at ${formatTime(quiz.publishedAt)}` : 'Not published'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 border-b border-dashed border-rule pb-2 last:border-0">
                <dt className="text-ink-soft">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto border-t border-rule pt-1">
            {!confirmReset ? (
              <button type="button" className="btn btn-ghost btn-sm mt-4 w-full text-ink-soft" onClick={() => setConfirmReset(true)}>
                <RotateCcw className="h-4 w-4" />
                Reset Demo Session
              </button>
            ) : (
              <div className="mt-4 rounded-sm border border-live/30 bg-live-tint p-4">
                <p className="flex items-start gap-2 text-[0.88rem] text-ink">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-live" />
                  Clear {liveEntries} live entr{liveEntries === 1 ? 'y' : 'ies'}, switch the quiz off and hide results? The 8 seeded members stay on the board.
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    className="btn btn-live btn-sm"
                    onClick={() => {
                      actions.resetQuizSession()
                      setConfirmReset(false)
                      toast('Demo session reset', { detail: 'Quiz is locked and ready for a fresh run.' })
                    }}
                  >
                    Reset session
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>
                    Keep entries
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Report */}
      <section className="rounded-md border border-rule-strong bg-alabaster p-6" aria-labelledby="report-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="report-title" className="text-[1.5rem]">
              Instant performance report
            </h2>
            <p className="text-[0.88rem] text-ink-soft">Ranked by score, then by fastest total time. Updates as each student submits.</p>
          </div>
          <div role="radiogroup" aria-label="Leaderboard size" className="inline-flex rounded-sm border border-rule-strong bg-paper p-1">
            {([5, 10] as const).map((n) => (
              <button key={n} type="button" role="radio" aria-checked={limit === n} onClick={() => setLimit(n)} className={`rounded-[3px] px-4 py-1.5 text-[0.88rem] font-semibold ${limit === n ? 'bg-forest text-alabaster' : 'text-ink-soft hover:text-ink'}`}>
                Top {n}
              </button>
            ))}
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-rule bg-rule lg:grid-cols-4">
          {[
            ['Total participants', String(stats.participants)],
            ['Average score', `${stats.avg.toFixed(1)} / ${stats.total}`],
            ['Highest score', `${stats.high} / ${stats.total}`],
            ['Top accuracy', `${stats.topAcc.toFixed(1)}%`],
          ].map(([k, v]) => (
            <div key={k} className="bg-paper px-5 py-4">
              <dt className="text-[0.78rem] text-ink-soft">{k}</dt>
              <dd className="mono mt-1 whitespace-nowrap text-[1.3rem] font-semibold sm:text-[1.6rem]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5">
          <Leaderboard ranked={ranked} limit={limit} caption={`Top ${limit} leaderboard`} showLive />
        </div>
      </section>
    </div>
  )
}
