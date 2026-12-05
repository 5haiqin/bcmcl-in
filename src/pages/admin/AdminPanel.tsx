import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { DatabaseBackup, ExternalLink, FileQuestion, Inbox, Megaphone, Radio } from 'lucide-react'
import { adminAccount } from '../../data/libraryConfig'
import { actions, activeQuestions, useDemo } from '../../store/demoStore'
import { formatTime } from '../../lib/format'
import { PortalBar, PortalLayout } from '../../components/SiteChrome'
import { SegmentedTabs } from '../../components/SegmentedTabs'
import { toast } from '../../components/Toaster'
import { QuizControl } from './QuizControl'
import { QuestionManager } from './QuestionManager'
import { Publisher } from './Publisher'
import { Enquiries } from './Enquiries'

type Tab = 'quiz' | 'questions' | 'publisher' | 'enquiries'
const tabIds: Tab[] = ['quiz', 'questions', 'publisher', 'enquiries']

export default function AdminPanel() {
  useEffect(() => {
    document.title = 'Admin Panel — BCMCL'
  }, [])

  return (
    <PortalLayout
      bar={
        <PortalBar
          title="Admin Panel"
          right={
            <a href="/student" target="_blank" rel="noopener" className="btn btn-white btn-sm btn-pill px-3">
              <span className="sm:hidden">Student tab</span>
              <span className="hidden sm:inline">Open Student Portal (New Tab)</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          }
        />
      }
    >
      <AdminDeck />
    </PortalLayout>
  )
}

/* ------------------------------------------------------------------ */
/* Sticky master switch card                                           */
/* ------------------------------------------------------------------ */

function Toggle({ on, onClick, label, tone, size = 'md' }: { on: boolean; onClick: () => void; label: string; tone: 'live' | 'amber'; size?: 'md' | 'lg' }) {
  const lg = size === 'lg'
  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`relative flex shrink-0 rounded-full p-1 transition-colors ${lg ? 'h-12 w-[5.25rem] sm:h-14 sm:w-[7rem]' : 'h-8 w-14'} ${on ? (tone === 'live' ? 'bg-live' : 'bg-amber') : 'bg-white/15'}`}
    >
      {lg && <span className={`mono absolute inset-y-0 flex items-center text-[0.78rem] font-bold tracking-[0.06em] sm:text-[0.9rem] ${on ? 'left-3 text-white sm:left-4' : 'right-3 text-white/60 sm:right-4'}`}>{on ? 'LIVE' : 'OFF'}</span>}
      <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 34 }} className={`relative block h-full rounded-full bg-white shadow-[0_3px_8px_rgb(0_0_0/0.3)] ${lg ? 'w-10 sm:w-12' : 'w-6'} ${on ? 'ml-auto' : ''}`} />
    </motion.button>
  )
}

function MasterSwitchCard() {
  const quiz = useDemo((s) => s.quiz)
  const count = activeQuestions(quiz).length
  const live = quiz.attempts.filter((a) => !a.seeded).length

  const toggleLive = () => {
    if (!quiz.isLive && !count) {
      toast('Add or activate at least one question first', { tone: 'info' })
      return
    }
    actions.setQuizLive(!quiz.isLive)
    toast(quiz.isLive ? 'Quiz closed for new entries' : 'Quiz is LIVE', { detail: quiz.isLive ? 'Members already answering can still finish.' : 'Every open Student Portal can start now.' })
  }
  const togglePublish = () => {
    actions.setResultsPublished(!quiz.resultsPublished)
    toast(quiz.resultsPublished ? 'Results withdrawn' : 'Results published to the Student Portal')
  }

  return (
    <div className="sticky top-14 z-40 -mx-4 bg-canvas/90 px-4 pb-3 pt-3 backdrop-blur-md sm:mx-0 sm:px-0 print-hide">
      <section className={`card-dark flex items-center gap-3 p-3 sm:gap-5 sm:p-4 ${quiz.isLive ? 'ring-2 ring-live/60' : ''}`} aria-label="Master quiz switch">
        <Toggle on={quiz.isLive} onClick={toggleLive} label="Master quiz switch" tone="live" size="lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[0.72rem] font-semibold text-white/55 sm:text-[0.8rem]">
            Master <span className="hidden sm:inline">quiz </span>switch
          </p>
          <p className="truncate text-[0.86rem] font-semibold sm:text-[1.05rem]" aria-live="polite">
            {quiz.isLive ? (
              <>
                Live now<span className="hidden sm:inline"> since</span> <span className="mono hidden sm:inline">{quiz.liveSince ? formatTime(quiz.liveSince) : ''}</span>
              </>
            ) : (
              <>
                <span className="hidden sm:inline">Off · </span>Waiting room
              </>
            )}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="mono text-[1.4rem] font-bold leading-none sm:text-[1.8rem]" aria-live="polite">
            {quiz.attempts.length}
          </p>
          <p className="mt-0.5 text-[0.68rem] text-white/55 sm:text-[0.74rem]">
            submitted<span className="hidden sm:inline"> · {live} live</span>
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-1 border-l border-white/10 pl-3 sm:flex-row sm:gap-3 sm:pl-5">
          <Toggle on={quiz.resultsPublished} onClick={togglePublish} label="Publish results" tone="amber" />
          <span className={`text-[0.66rem] font-semibold sm:text-[0.85rem] ${quiz.resultsPublished ? 'text-amber' : 'text-white/60'}`}>{quiz.resultsPublished ? 'Published' : 'Publish'}</span>
        </div>
      </section>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Deck                                                                */
/* ------------------------------------------------------------------ */

function AdminDeck() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as Tab | null
  const tab: Tab = raw && tabIds.includes(raw) ? raw : 'quiz'
  const quiz = useDemo((s) => s.quiz)
  const pending = useDemo((s) => s.enquiries.filter((e) => e.status === 'Pending Review').length)
  const [confirmRestore, setConfirmRestore] = useState(false)

  return (
    <div className="shell pb-10">
      <MasterSwitchCard />

      <div className="mt-3">
        <p className="text-[0.85rem] text-ink-soft">{adminAccount.role}</p>
        <h1 className="text-[1.7rem] sm:text-[2.1rem]">{adminAccount.name}</h1>
      </div>

      <SegmentedTabs
        id="admin-tabs"
        label="Admin panel"
        textOnlyOnPhone
        className="mt-4"
        value={tab}
        onChange={(t) => setParams(t === 'quiz' ? {} : { tab: t })}
        items={[
          { id: 'quiz', label: 'Live Quiz & Report', short: 'Quiz', icon: Radio, badge: quiz.isLive ? <span className="live-dot block" aria-label="Live" /> : undefined },
          { id: 'questions', label: `Questions (${quiz.questions.length})`, short: `Qs (${quiz.questions.length})`, icon: FileQuestion },
          { id: 'publisher', label: 'Publisher', icon: Megaphone },
          {
            id: 'enquiries',
            label: 'Enquiries',
            icon: Inbox,
            badge: pending ? <span className="mono grid h-5 min-w-5 place-items-center rounded-full bg-amber px-1 text-[0.68rem] font-bold text-white">{pending}</span> : undefined,
          },
        ]}
      />

      <div className="mt-6">
        {tab === 'quiz' && <QuizControl />}
        {tab === 'questions' && <QuestionManager />}
        {tab === 'publisher' && <Publisher />}
        {tab === 'enquiries' && <Enquiries />}
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-[0.85rem] text-ink-soft">
        <p>Demo data lives in this browser. Every open tab of this site shares it.</p>
        {confirmRestore ? (
          <span className="flex flex-wrap items-center gap-2">
            Restore the original quiz, briefs, openings, enquiries and passes?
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
