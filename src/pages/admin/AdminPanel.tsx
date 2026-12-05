import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight, CircleAlert, DatabaseBackup, FileQuestion, Inbox, Megaphone, Radio, ShieldCheck } from 'lucide-react'
import { adminAccount } from '../../data/libraryConfig'
import { ADMIN_SESSION_KEY, actions, session, useDemo, useSessionValue } from '../../store/demoStore'
import { GateFrame, PortalBar, PortalLayout } from '../../components/SiteChrome'
import { PortraitPlate } from '../../components/PortraitPlate'
import { toast } from '../../components/Toaster'
import { QuizControl } from './QuizControl'
import { QuestionManager } from './QuestionManager'
import { Publisher } from './Publisher'
import { Enquiries } from './Enquiries'

type Tab = 'quiz' | 'questions' | 'publisher' | 'enquiries'
const tabIds: Tab[] = ['quiz', 'questions', 'publisher', 'enquiries']

export default function AdminPanel() {
  const signedIn = useSessionValue(ADMIN_SESSION_KEY) === '1'

  useEffect(() => {
    document.title = signedIn ? 'Quiz Master Control — BCMCL' : 'Admin Panel — BCMCL'
  }, [signedIn])

  return (
    <PortalLayout bar={<PortalBar portal="admin" userLabel={signedIn ? adminAccount.name : undefined} onSignOut={signedIn ? session.logoutAdmin : undefined} />}>
      {signedIn ? <AdminShell /> : <AdminGate />}
    </PortalLayout>
  )
}

function AdminGate() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (username.trim().toLowerCase() !== adminAccount.username || password !== adminAccount.password) {
      setError('Username or password is incorrect. Use the demo login on the right if you are presenting.')
      return
    }
    session.loginAdmin()
  }

  return (
    <GateFrame
      title="Admin & Quiz Master"
      intro="Run the Saturday live quiz, publish job openings and current affairs, and follow up on admission enquiries."
      aside={
        <div className="rounded-md border border-rule-strong bg-alabaster p-6 sm:p-7">
          <h2 className="font-sans text-[1rem] font-semibold tracking-normal">1-Click Demo Quiz Master Login</h2>
          <p className="mt-1 text-[0.88rem] text-ink-soft">For presentations. Open the Student Portal in a second tab to see every change arrive live.</p>
          <button type="button" onClick={session.loginAdmin} className="group mt-5 flex w-full items-center gap-4 rounded-sm border border-rule-strong bg-paper p-3.5 text-left transition-colors hover:border-forest hover:bg-forest-tint/40">
            <PortraitPlate name={adminAccount.name} tone="forest" className="h-14 w-12 shrink-0 rounded-sm" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{adminAccount.name}</span>
              <span className="block text-[0.8rem] text-ink-soft">{adminAccount.role}</span>
            </span>
            <span className="flex items-center gap-1 text-[0.85rem] font-semibold text-forest">
              Sign in
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>
          <ul className="mt-6 grid gap-2.5 border-t border-rule pt-5 text-[0.88rem] text-ink-soft">
            {[
              [Radio, 'Switch the live quiz on and off for every student at once'],
              [FileQuestion, 'Edit, add or switch off questions in the bank'],
              [Megaphone, 'Publish openings and briefs to the website instantly'],
              [Inbox, 'Track admission enquiries from form to confirmed desk'],
            ].map(([Icon, text]) => {
              const I = Icon as typeof Radio
              return (
                <li key={text as string} className="flex items-start gap-2.5">
                  <I className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  {text as string}
                </li>
              )
            })}
          </ul>
        </div>
      }
    >
      <form onSubmit={submit} className="grid max-w-md gap-4" noValidate>
        <label className="block">
          <span className="label">Username</span>
          <input className="field" value={username} onChange={(e) => (setUsername(e.target.value), setError(''))} autoComplete="username" aria-invalid={!!error} />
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
            <ShieldCheck className="h-4 w-4" />
            Sign in
          </button>
          <span className="text-[0.82rem] text-ink-soft">
            Demo: <span className="mono">{adminAccount.username}</span> / <span className="mono">{adminAccount.password}</span>
          </span>
        </div>
      </form>
    </GateFrame>
  )
}

function AdminShell() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as Tab | null
  const tab: Tab = raw && tabIds.includes(raw) ? raw : 'quiz'
  const quiz = useDemo((s) => s.quiz)
  const pending = useDemo((s) => s.enquiries.filter((e) => e.status === 'Pending Review').length)
  const jobs = useDemo((s) => s.jobs.length)
  const affairs = useDemo((s) => s.currentAffairs.length)
  const [confirmRestore, setConfirmRestore] = useState(false)

  const go = (t: Tab) => {
    setParams(t === 'quiz' ? {} : { tab: t })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const items: { id: Tab; label: string; icon: typeof Radio; meta: ReactNode }[] = [
    { id: 'quiz', label: 'Live Quiz & Report', icon: Radio, meta: quiz.isLive ? <span className="live-dot" aria-label="Live" /> : null },
    { id: 'questions', label: 'Question Bank', icon: FileQuestion, meta: <span className="mono text-[0.75rem] text-ink-soft">{quiz.questions.filter((q) => q.active).length}</span> },
    { id: 'publisher', label: 'Publisher', icon: Megaphone, meta: <span className="mono text-[0.75rem] text-ink-soft">{jobs + affairs}</span> },
    { id: 'enquiries', label: 'Enquiries', icon: Inbox, meta: pending ? <span className="mono rounded-sm bg-ochre px-1.5 text-[0.72rem] font-bold text-alabaster">{pending}</span> : null },
  ]

  return (
    <div className="shell py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.9rem] text-ink-soft">{adminAccount.role}</p>
          <h1 className="text-[2.2rem] sm:text-[2.6rem]">Desk of {adminAccount.name}</h1>
        </div>
        <p className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.85rem] font-semibold ${quiz.isLive ? 'border-live/30 bg-live-tint text-live' : 'border-rule-strong bg-alabaster text-ink-soft'}`} aria-live="polite">
          {quiz.isLive ? <span className="live-dot" /> : <span className="h-2 w-2 rounded-full bg-ink-faint" />}
          {quiz.isLive ? 'Quiz is live' : quiz.resultsPublished ? 'Results published' : 'Quiz is off'}
        </p>
      </div>

      <nav aria-label="Admin panel" className="scrollbar-none -mx-5 mt-6 overflow-x-auto border-b border-rule px-5 md:mx-0 md:px-0">
        <ul className="flex min-w-max gap-1">
          {items.map(({ id, label, icon: Icon, meta }) => {
            const on = tab === id
            return (
              <li key={id}>
                <button type="button" onClick={() => go(id)} aria-current={on ? 'page' : undefined} className={`relative flex items-center gap-2 px-3.5 py-3 text-[0.92rem] font-medium transition-colors ${on ? 'text-forest' : 'text-ink-soft hover:text-ink'}`}>
                  <Icon className="h-4 w-4" />
                  {label}
                  {meta}
                  {on && <span className="absolute inset-x-2 -bottom-px h-[2px] bg-forest" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-8">
        {tab === 'quiz' && <QuizControl />}
        {tab === 'questions' && <QuestionManager />}
        {tab === 'publisher' && <Publisher />}
        {tab === 'enquiries' && <Enquiries />}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5 text-[0.85rem] text-ink-soft">
        <p>Demo data lives in this browser only. Every open tab of this site shares it.</p>
        {confirmRestore ? (
          <span className="flex flex-wrap items-center gap-2">
            Restore the original quiz, briefs, openings, enquiries and student progress?
            <button
              type="button"
              className="btn btn-live btn-sm"
              onClick={() => {
                actions.restoreAllDemoData()
                setConfirmRestore(false)
                toast('All demo data restored', { detail: 'Every open tab now shows the original demo.' })
              }}
            >
              Restore
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmRestore(false)}>
              Cancel
            </button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm text-ink-soft" onClick={() => setConfirmRestore(true)}>
            <DatabaseBackup className="h-4 w-4" />
            Restore all demo data
          </button>
        )}
      </div>
    </div>
  )
}
