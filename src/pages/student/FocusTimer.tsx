import { useEffect, useMemo, useRef, useState } from 'react'
import { Flame, Pause, Play, RotateCcw, Save } from 'lucide-react'
import type { DemoStudent } from '../../data/libraryConfig'
import { actions, emptyProgress, localDateKey, session, studyStreak, useDemo } from '../../store/demoStore'
import { clock, formatDate } from '../../lib/format'
import { toast } from '../../components/Toaster'

interface TimerState {
  durationSec: number
  startedAt: number | null
  elapsedBefore: number
}

const presets = [
  { min: 25, label: 'Pomodoro' },
  { min: 50, label: 'Deep work' },
  { min: 90, label: 'Mock test' },
]

const timerKey = (id: string) => `bcmcl:timer:${id}`

function loadTimer(id: string): TimerState {
  try {
    const raw = session.read(timerKey(id))
    if (raw) return JSON.parse(raw) as TimerState
  } catch {
    /* ignore */
  }
  return { durationSec: 25 * 60, startedAt: null, elapsedBefore: 0 }
}

function chime() {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    ;[660, 880].forEach((f, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = f
      o.type = 'sine'
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.25)
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.25 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.25 + 0.6)
      o.connect(g).connect(ctx.destination)
      o.start(ctx.currentTime + i * 0.25)
      o.stop(ctx.currentTime + i * 0.25 + 0.65)
    })
  } catch {
    /* audio unavailable */
  }
}

export function useStudyStats(studentId: string) {
  const progress = useDemo((s) => s.progress[studentId]) ?? emptyProgress()
  return useMemo(() => {
    const log = progress.studyLog
    const days = Array.from({ length: 14 }).map((_, i) => {
      const d = new Date(Date.now() - (13 - i) * 86_400_000)
      const key = localDateKey(d)
      return { key, date: d, minutes: log[key] ?? 0, today: i === 13 }
    })
    const week = days.slice(-7).reduce((a, d) => a + d.minutes, 0)
    return { days, week, today: days[13].minutes, streak: studyStreak(log) }
  }, [progress.studyLog])
}

export function StreakBars({ days, compact = false }: { days: { key: string; date: Date; minutes: number; today: boolean }[]; compact?: boolean }) {
  const max = Math.max(240, ...days.map((d) => d.minutes))
  return (
    <div className={`flex items-end gap-1.5 ${compact ? 'h-14' : 'h-32'}`} role="img" aria-label={`Study minutes over the last ${days.length} days`}>
      {days.map((d) => (
        <div key={d.key} className="flex h-full flex-1 flex-col justify-end" title={`${formatDate(d.date, { day: 'numeric', month: 'short' })}: ${d.minutes} min`}>
          <div
            className={`w-full rounded-t-[4px] ${d.today ? 'bg-amber' : d.minutes ? 'bg-brand' : 'bg-line'}`}
            style={{ height: `${d.minutes ? Math.max(6, (d.minutes / max) * 100) : 4}%` }}
          />
        </div>
      ))}
    </div>
  )
}

export function FocusTimer({ student }: { student: DemoStudent }) {
  const [timer, setTimerState] = useState<TimerState>(() => loadTimer(student.id))
  const [now, setNow] = useState(Date.now())
  const [custom, setCustom] = useState('')
  const notified = useRef(false)
  const stats = useStudyStats(student.id)

  const setTimer = (t: TimerState) => {
    setTimerState(t)
    session.write(timerKey(student.id), JSON.stringify(t))
  }

  const elapsed = Math.min(timer.durationSec, timer.elapsedBefore + (timer.startedAt ? (now - timer.startedAt) / 1000 : 0))
  const remaining = Math.max(0, timer.durationSec - elapsed)
  const running = timer.startedAt !== null && remaining > 0
  const complete = remaining <= 0

  useEffect(() => {
    if (!timer.startedAt) return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [timer.startedAt])

  useEffect(() => {
    if (complete && timer.startedAt && !notified.current) {
      notified.current = true
      chime()
      toast('Focus session complete', { detail: 'Log it to add the minutes to your streak.' })
      setTimer({ ...timer, startedAt: null, elapsedBefore: timer.durationSec })
    }
    if (!complete) notified.current = false
  }, [complete])

  useEffect(() => {
    const original = document.title
    if (running) document.title = `${clock(remaining)} · Focus — BCMCL`
    return () => {
      document.title = original
    }
  }, [running, remaining])

  const pick = (min: number) => setTimer({ durationSec: Math.round(min * 60), startedAt: null, elapsedBefore: 0 })
  const start = () => {
    setNow(Date.now())
    setTimer({ ...timer, startedAt: Date.now() })
  }
  const pause = () => setTimer({ ...timer, startedAt: null, elapsedBefore: elapsed })
  const reset = () => setTimer({ ...timer, startedAt: null, elapsedBefore: 0 })
  const minutesDone = Math.floor(elapsed / 60)
  const log = () => {
    if (minutesDone < 1) return
    actions.logStudy(student.id, minutesDone)
    toast(`${minutesDone} minutes logged`, { detail: 'Today’s total and your streak are updated.' })
    setTimer({ ...timer, startedAt: null, elapsedBefore: 0 })
  }

  const r = 118
  const circ = 2 * Math.PI * r
  const progress = elapsed / timer.durationSec
  const activePreset = presets.find((p) => p.min * 60 === timer.durationSec)

  return (
    <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
      <section className="card p-5 sm:p-7" aria-labelledby="timer-title">
        <h2 id="timer-title" className="text-[1.45rem] sm:text-[1.6rem]">
          Focus timer
        </h2>
        <p className="mt-1 text-[0.92rem] text-ink-soft">Pick a length, put your phone face down, and start. Log the session when you finish.</p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <button
              key={p.min}
              type="button"
              disabled={running}
              onClick={() => pick(p.min)}
              aria-pressed={activePreset?.min === p.min}
              className={`min-w-[5.5rem] flex-1 rounded-xl border px-3.5 py-2 text-left transition-colors disabled:opacity-50 sm:flex-none ${activePreset?.min === p.min ? 'border-brand bg-brand text-white' : 'border-line-strong bg-canvas hover:border-ink'}`}
            >
              <span className="mono block text-[1rem] font-semibold">{p.min} min</span>
              <span className={`block text-[0.72rem] ${activePreset?.min === p.min ? 'text-white/75' : 'text-ink-soft'}`}>{p.label}</span>
            </button>
          ))}
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              const m = Number(custom)
              if (m >= 1 && m <= 240) {
                pick(m)
                setCustom('')
              }
            }}
          >
            <label className="sr-only" htmlFor="custom-min">
              Custom minutes
            </label>
            <input id="custom-min" className="field mono w-24" inputMode="numeric" placeholder="Custom" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, '').slice(0, 3))} disabled={running} />
            <button type="submit" className="btn btn-secondary btn-sm" disabled={running || !(Number(custom) >= 1 && Number(custom) <= 240)}>
              Set
            </button>
          </form>
        </div>

        <div className="mt-8 flex flex-col items-center">
          <div className="relative h-60 w-60 sm:h-72 sm:w-72">
            <svg viewBox="0 0 260 260" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="130" cy="130" r={r} fill="none" stroke="#EEF2F0" strokeWidth="10" />
              <circle cx="130" cy="130" r={r} fill="none" stroke={complete ? '#D97706' : '#0F7657'} strokeWidth="10" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - progress)} style={{ transition: 'stroke-dashoffset 250ms linear' }} />
              {Array.from({ length: 60 }).map((_, i) => {
                const a = (i / 60) * Math.PI * 2
                return <line key={i} x1={130 + 104 * Math.cos(a)} y1={130 + 104 * Math.sin(a)} x2={130 + (i % 5 === 0 ? 97 : 100) * Math.cos(a)} y2={130 + (i % 5 === 0 ? 97 : 100) * Math.sin(a)} stroke="#CBD5CF" strokeWidth="1" />
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="mono text-[3.1rem] font-bold leading-none tracking-[-0.04em] tabular-nums sm:text-[3.8rem]" role="timer" aria-live="off">
                {clock(remaining)}
              </p>
              <p className="mt-2 text-[0.85rem] text-ink-soft">{complete ? 'Session complete' : running ? 'Focusing…' : elapsed > 0 ? 'Paused' : `${Math.round(timer.durationSec / 60)}-minute session`}</p>
            </div>
          </div>

          <div className="mt-6 grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:justify-center">
            {running ? (
              <button type="button" className="btn btn-secondary min-w-[8rem]" onClick={pause}>
                <Pause className="h-4 w-4" />
                Pause
              </button>
            ) : (
              <button type="button" className="btn btn-primary min-w-[8rem]" onClick={start} disabled={complete}>
                <Play className="h-4 w-4" />
                {elapsed > 0 ? 'Resume' : 'Start'}
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={elapsed === 0}>
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
            <button type="button" className={`btn col-span-2 ${complete ? 'btn-primary' : 'btn-secondary'}`} onClick={log} disabled={minutesDone < 1}>
              <Save className="h-4 w-4" />
              Log Completed Session{minutesDone >= 1 ? ` (${minutesDone} min)` : ''}
            </button>
          </div>
          {minutesDone < 1 && <p className="mt-3 text-[0.8rem] text-ink-soft">Study for at least one minute to log a session.</p>}
        </div>
      </section>

      <section className="card p-5 sm:p-7" aria-labelledby="streak-title">
        <h2 id="streak-title" className="text-[1.45rem] sm:text-[1.6rem]">
          Daily streak
        </h2>
        <div className="mt-5 flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-amber-tint">
            <Flame className="h-7 w-7 text-amber" />
          </span>
          <p>
            <span className="mono text-[2.4rem] font-semibold leading-none">{stats.streak}</span>
            <span className="ml-2 text-ink-soft">day{stats.streak === 1 ? '' : 's'} in a row</span>
          </p>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
          <div className="bg-canvas px-4 py-3">
            <dt className="text-[0.75rem] text-ink-soft">Today</dt>
            <dd className="mono text-[1.3rem] font-semibold">{(stats.today / 60).toFixed(1)} h</dd>
          </div>
          <div className="bg-canvas px-4 py-3">
            <dt className="text-[0.75rem] text-ink-soft">Last 7 days</dt>
            <dd className="mono text-[1.3rem] font-semibold">{(stats.week / 60).toFixed(1)} h</dd>
          </div>
        </dl>
        <div className="mt-6">
          <StreakBars days={stats.days} />
          <div className="mono mt-2 flex justify-between text-[0.7rem] text-ink-soft">
            <span>{formatDate(stats.days[0].date, { day: 'numeric', month: 'short' })}</span>
            <span className="text-amber">Today</span>
          </div>
        </div>
        <p className="mt-5 text-[0.85rem] text-ink-soft">A day counts towards your streak when at least one session is logged.</p>
      </section>
    </div>
  )
}
