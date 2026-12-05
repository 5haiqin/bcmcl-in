/**
 * demoStore — the live state behind the whole prototype.
 *
 * State is kept in localStorage and mirrored to every open tab through both
 * the `storage` event and a BroadcastChannel named 'bcmcl-live-sync'. A change
 * made in the Admin tab (switching the quiz on, publishing results, posting a
 * job) therefore appears in the Student tab and on the website immediately.
 */
import { useMemo, useSyncExternalStore } from 'react'
import {
  currentAffairs as seedAffairs,
  demoStudents,
  jobOpenings as seedJobs,
  quizDefaults,
  quizQuestions as seedQuestions,
  seedAttempts,
  seedEnquiries,
  syllabus,
  type AddOn,
  type CurrentAffair,
  type DemoStudent,
  type JobOpening,
  type QuizQuestion,
  type ShiftId,
  type SyllabusKey,
  type TargetExam,
} from '../data/libraryConfig'

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type EnquiryStatus = 'Pending Review' | 'Contacted' | 'Seat Confirmed'
export const enquiryStatuses: EnquiryStatus[] = ['Pending Review', 'Contacted', 'Seat Confirmed']

export interface Enquiry {
  ref: string
  name: string
  mobile: string
  email: string
  exam: TargetExam
  shift: ShiftId
  desk: string
  addOns: AddOn['id'][]
  monthly: number
  submittedAt: number
  status: EnquiryStatus
}

export interface QuizAttempt {
  id: string
  studentId: string
  name: string
  exam: string
  score: number
  total: number
  attempted: number
  timeTakenSec: number
  submittedAt: number
  seeded: boolean
  answers?: (number | null)[]
  questionIds?: string[]
}

export interface QuizSession {
  id: string
  title: string
  category: string
  perQuestionSeconds: number
  isLive: boolean
  liveSince: number | null
  resultsPublished: boolean
  publishedAt: number | null
  questions: QuizQuestion[]
  attempts: QuizAttempt[]
}

export interface QuizHistoryEntry {
  sessionId: string
  title: string
  date: number
  score: number
  total: number
  rank: number
  participants: number
}

export interface StudentProgress {
  studyLog: Record<string, number>
  bookmarksCA: string[]
  revisedCA: string[]
  bookmarksJobs: string[]
  syllabus: Partial<Record<SyllabusKey, string[]>>
  quizHistory: QuizHistoryEntry[]
}

export interface DemoState {
  schema: number
  updatedAt: number
  /** Identifies the tab that made the latest change. */
  origin: string
  /** Short description of the latest change, shown as a toast in other tabs. */
  lastChange: string
  quiz: QuizSession
  currentAffairs: CurrentAffair[]
  jobs: JobOpening[]
  enquiries: Enquiry[]
  /** Passes created with Quick Sign-Up. */
  members: DemoStudent[]
  progress: Record<string, StudentProgress>
}

/* ------------------------------------------------------------------ */
/* Seed                                                                */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'bcmcl:demo-state'
const CHANNEL_NAME = 'bcmcl-live-sync'
const SCHEMA = 5
const DAY = 86_400_000

export const TAB_ID = Math.random().toString(36).slice(2, 10)

export function uid(prefix = ''): string {
  return prefix + Math.random().toString(36).slice(2, 9)
}

export function localDateKey(d: Date = new Date()): string {
  const tz = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - tz).toISOString().slice(0, 10)
}

function seedAttemptsFresh(): QuizAttempt[] {
  const now = Date.now()
  return seedAttempts.map((a, i) => ({
    ...a,
    id: `seed-attempt-${i + 1}`,
    seeded: true,
    submittedAt: now - (40 - i * 3) * 60_000,
  }))
}

function freshQuiz(questions: QuizQuestion[] = seedQuestions.map((q) => ({ ...q }))): QuizSession {
  return {
    id: uid('quiz-'),
    title: quizDefaults.title,
    category: quizDefaults.category,
    perQuestionSeconds: quizDefaults.perQuestionSeconds,
    isLive: false,
    liveSince: null,
    resultsPublished: false,
    publishedAt: null,
    questions,
    attempts: seedAttemptsFresh(),
  }
}

function seedProgress(): Record<string, StudentProgress> {
  const out: Record<string, StudentProgress> = {}
  const today = new Date()
  demoStudents.forEach((s, idx) => {
    const studyLog: Record<string, number> = {}
    // studyHistory covers the days before today, most recent last.
    s.studyHistory.forEach((minutes, i) => {
      const daysBack = s.studyHistory.length - i
      studyLog[localDateKey(new Date(today.getTime() - daysBack * DAY))] = minutes
    })
    const groups = syllabus[s.syllabusKey]
    const checked: string[] = []
    groups.forEach((g, gi) => {
      g.topics.forEach((t, ti) => {
        const share = idx === 2 ? 0.62 : idx === 1 ? 0.48 : 0.4
        if (ti < Math.round(g.topics.length * share) - gi) checked.push(topicKey(g.title, t))
      })
    })
    out[s.id] = {
      studyLog,
      bookmarksCA: idx === 0 ? ['ca-census', 'ca-sundarban'] : idx === 1 ? ['ca-gst'] : ['ca-nisar', 'ca-ax4'],
      revisedCA: idx === 0 ? ['ca-santiniketan'] : [],
      bookmarksJobs: idx === 0 ? ['job-wbcs'] : idx === 1 ? ['job-cgl'] : ['job-ntpc'],
      syllabus: { [s.syllabusKey]: checked },
      quizHistory: [
        {
          sessionId: 'pq-48',
          title: 'Modern Indian History Sprint',
          date: Date.now() - 7 * DAY,
          score: [6, 5, 7][idx],
          total: 8,
          rank: [4, 9, 2][idx],
          participants: 31,
        },
      ],
    }
  })
  return out
}

function createSeedState(): DemoState {
  return {
    schema: SCHEMA,
    updatedAt: Date.now(),
    origin: TAB_ID,
    lastChange: 'Demo data loaded',
    quiz: freshQuiz(),
    currentAffairs: seedAffairs.map((a) => ({ ...a })),
    jobs: seedJobs.map((j) => ({ ...j })),
    enquiries: seedEnquiries.map((e) => ({ ...e })),
    members: [],
    progress: seedProgress(),
  }
}

export function topicKey(group: string, topic: string): string {
  return `${group}::${topic}`
}

/* ------------------------------------------------------------------ */
/* Persistence & cross-tab sync                                        */
/* ------------------------------------------------------------------ */

function readStorage(): DemoState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as DemoState
    return parsed && parsed.schema === SCHEMA ? parsed : null
  } catch {
    return null
  }
}

function writeStorage(s: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s))
  } catch {
    /* Storage full or blocked (private mode): the tab keeps working in memory. */
  }
}

let state: DemoState = readStorage() ?? createSeedState()
writeStorage(state)

type Listener = () => void
const listeners = new Set<Listener>()
const remoteListeners = new Set<(change: string, next: DemoState, prev: DemoState) => void>()

function emit() {
  listeners.forEach((l) => l())
}

const channel: BroadcastChannel | null = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null

function receive(next: DemoState | null) {
  if (!next || next.schema !== SCHEMA) return
  if (next.updatedAt === state.updatedAt && next.origin === state.origin) return
  if (next.updatedAt < state.updatedAt) return
  const prev = state
  state = next
  emit()
  if (next.origin !== TAB_ID) remoteListeners.forEach((l) => l(next.lastChange, next, prev))
}

channel?.addEventListener('message', (e: MessageEvent) => {
  const data = e.data as { type?: string; state?: DemoState }
  if (data?.type === 'state') receive(data.state ?? null)
})

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return
    if (!e.newValue) {
      // Storage was cleared in another tab: fall back to fresh seed data.
      receive({ ...createSeedState(), origin: 'cleared', lastChange: 'Demo data restored' })
      return
    }
    try {
      receive(JSON.parse(e.newValue) as DemoState)
    } catch {
      /* ignore malformed payloads */
    }
  })
}

function setState(change: string, updater: (s: DemoState) => DemoState) {
  const next = updater(state)
  state = { ...next, updatedAt: Math.max(Date.now(), state.updatedAt + 1), origin: TAB_ID, lastChange: change }
  writeStorage(state)
  channel?.postMessage({ type: 'state', state })
  emit()
}

function subscribe(listener: Listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getState(): DemoState {
  return state
}

/** Subscribe to a slice of the demo state. The selector must return a slice, not a new object. */
export function useDemo<T>(selector: (s: DemoState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  )
}

/** Called with a human-readable description whenever another tab changes the state. */
export function onRemoteChange(fn: (change: string, next: DemoState, prev: DemoState) => void) {
  remoteListeners.add(fn)
  return () => {
    remoteListeners.delete(fn)
  }
}

/* ------------------------------------------------------------------ */
/* Derived helpers                                                     */
/* ------------------------------------------------------------------ */

export function rankAttempts(attempts: QuizAttempt[]): QuizAttempt[] {
  return [...attempts].sort((a, b) => b.score - a.score || a.timeTakenSec - b.timeTakenSec || a.submittedAt - b.submittedAt)
}

export function activeQuestions(quiz: QuizSession): QuizQuestion[] {
  return quiz.questions.filter((q) => q.active)
}

export function emptyProgress(): StudentProgress {
  return { studyLog: {}, bookmarksCA: [], revisedCA: [], bookmarksJobs: [], syllabus: {}, quizHistory: [] }
}

/** Consecutive days with study logged, ending today (or yesterday if nothing is logged yet today). */
export function studyStreak(log: Record<string, number>): number {
  let streak = 0
  const now = Date.now()
  const todayKey = localDateKey()
  let offset = (log[todayKey] ?? 0) > 0 ? 0 : 1
  for (;;) {
    const key = localDateKey(new Date(now - offset * DAY))
    if ((log[key] ?? 0) > 0) {
      streak++
      offset++
    } else break
  }
  return streak
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

function updateProgress(studentId: string, change: string, fn: (p: StudentProgress) => StudentProgress) {
  setState(change, (s) => ({
    ...s,
    progress: { ...s.progress, [studentId]: fn(s.progress[studentId] ?? emptyProgress()) },
  }))
}

function toggleIn(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
}

export const actions = {
  /* Quiz control */
  setQuizLive(isLive: boolean) {
    setState(isLive ? 'Quiz Master switched the quiz LIVE' : 'Quiz Master closed the quiz', (s) => ({
      ...s,
      quiz: { ...s.quiz, isLive, liveSince: isLive ? Date.now() : s.quiz.liveSince },
    }))
  },
  updateQuizConfig(patch: Partial<Pick<QuizSession, 'title' | 'category' | 'perQuestionSeconds'>>) {
    setState('Quiz settings updated', (s) => ({ ...s, quiz: { ...s.quiz, ...patch } }))
  },
  upsertQuestion(q: QuizQuestion) {
    setState('Question bank updated', (s) => {
      const exists = s.quiz.questions.some((x) => x.id === q.id)
      const questions = exists ? s.quiz.questions.map((x) => (x.id === q.id ? q : x)) : [...s.quiz.questions, q]
      return { ...s, quiz: { ...s.quiz, questions } }
    })
  },
  toggleQuestion(id: string) {
    setState('Question bank updated', (s) => ({
      ...s,
      quiz: { ...s.quiz, questions: s.quiz.questions.map((q) => (q.id === id ? { ...q, active: !q.active } : q)) },
    }))
  },
  deleteQuestion(id: string) {
    setState('Question removed', (s) => ({
      ...s,
      quiz: { ...s.quiz, questions: s.quiz.questions.filter((q) => q.id !== id) },
    }))
  },
  submitAttempt(attempt: Omit<QuizAttempt, 'id' | 'submittedAt' | 'seeded'>) {
    setState(`${attempt.name} submitted the quiz`, (s) => {
      const others = s.quiz.attempts.filter((a) => a.studentId !== attempt.studentId)
      const record: QuizAttempt = { ...attempt, id: uid('att-'), submittedAt: Date.now(), seeded: false }
      return { ...s, quiz: { ...s.quiz, attempts: [...others, record] } }
    })
  },
  setResultsPublished(published: boolean) {
    setState(published ? 'Results published to the Student Portal' : 'Results withdrawn for review', (s) => ({
      ...s,
      quiz: { ...s.quiz, resultsPublished: published, publishedAt: published ? Date.now() : null },
    }))
  },
  /** Clears live attempts, re-locks the quiz and restores the eight seeded participants. */
  resetQuizSession() {
    setState('Demo quiz session was reset', (s) => {
      const ranked = rankAttempts(s.quiz.attempts)
      const progress = { ...s.progress }
      if (s.quiz.resultsPublished) {
        ranked.forEach((a, i) => {
          if (a.seeded) return
          const p = progress[a.studentId] ?? emptyProgress()
          progress[a.studentId] = {
            ...p,
            quizHistory: [
              ...p.quizHistory,
              { sessionId: s.quiz.id, title: s.quiz.title, date: a.submittedAt, score: a.score, total: a.total, rank: i + 1, participants: ranked.length },
            ],
          }
        })
      }
      const quiz = freshQuiz(s.quiz.questions)
      return {
        ...s,
        progress,
        quiz: { ...quiz, title: s.quiz.title, category: s.quiz.category, perQuestionSeconds: s.quiz.perQuestionSeconds },
      }
    })
  },

  /* Publisher */
  publishAffair(item: CurrentAffair) {
    setState(`New current affairs brief: ${item.title}`, (s) => ({ ...s, currentAffairs: [item, ...s.currentAffairs] }))
  },
  publishJob(item: JobOpening) {
    setState(`New job opening: ${item.title}`, (s) => ({ ...s, jobs: [item, ...s.jobs] }))
  },
  removeAffair(id: string) {
    setState('Brief removed', (s) => ({ ...s, currentAffairs: s.currentAffairs.filter((a) => a.id !== id) }))
  },
  removeJob(id: string) {
    setState('Job opening removed', (s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }))
  },

  /* Admissions */
  addEnquiry(e: Enquiry) {
    setState(`New admission enquiry from ${e.name}`, (s) => ({ ...s, enquiries: [e, ...s.enquiries] }))
  },
  setEnquiryStatus(ref: string, status: EnquiryStatus) {
    setState(`Enquiry ${ref} marked ${status}`, (s) => ({
      ...s,
      enquiries: s.enquiries.map((e) => (e.ref === ref ? { ...e, status } : e)),
    }))
  },

  /* Quick Sign-Up passes */
  addMember(m: DemoStudent) {
    setState(`${m.name} signed up for a ${m.exam} pass`, (s) => ({ ...s, members: [...s.members, m] }))
  },
  updateMember(id: string, patch: Partial<Pick<DemoStudent, 'name' | 'exam' | 'syllabusKey'>>) {
    setState('Membership pass updated', (s) => ({ ...s, members: s.members.map((m) => (m.id === id ? { ...m, ...patch } : m)) }))
  },

  /* Student progress */
  logStudy(studentId: string, minutes: number) {
    const key = localDateKey()
    updateProgress(studentId, 'Study session logged', (p) => ({ ...p, studyLog: { ...p.studyLog, [key]: (p.studyLog[key] ?? 0) + minutes } }))
  },
  toggleBookmarkCA(studentId: string, id: string) {
    updateProgress(studentId, 'Bookmarks updated', (p) => ({ ...p, bookmarksCA: toggleIn(p.bookmarksCA, id) }))
  },
  toggleRevisedCA(studentId: string, id: string) {
    updateProgress(studentId, 'Revision updated', (p) => ({ ...p, revisedCA: toggleIn(p.revisedCA, id) }))
  },
  toggleBookmarkJob(studentId: string, id: string) {
    updateProgress(studentId, 'Bookmarks updated', (p) => ({ ...p, bookmarksJobs: toggleIn(p.bookmarksJobs, id) }))
  },
  toggleSyllabusTopic(studentId: string, exam: SyllabusKey, key: string) {
    updateProgress(studentId, 'Syllabus progress updated', (p) => ({
      ...p,
      syllabus: { ...p.syllabus, [exam]: toggleIn(p.syllabus[exam] ?? [], key) },
    }))
  },

  /** Restores every demo record (quiz, content, enquiries, student progress). */
  restoreAllDemoData() {
    setState('All demo data restored', () => createSeedState())
  },
}

/* ------------------------------------------------------------------ */
/* Per-tab sessions (sessionStorage, so two tabs can be two people)    */
/* ------------------------------------------------------------------ */

const sessionListeners = new Set<Listener>()

function readSession(key: string): string | null {
  try {
    return sessionStorage.getItem(key)
  } catch {
    return null
  }
}

function writeSession(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
  sessionListeners.forEach((l) => l())
}

function subscribeSession(l: Listener) {
  sessionListeners.add(l)
  return () => sessionListeners.delete(l)
}

export const STUDENT_SESSION_KEY = 'bcmcl:student'
export const DEFAULT_STUDENT_ID = demoStudents[0].id

export function useSessionValue(key: string): string | null {
  return useSyncExternalStore(subscribeSession, () => readSession(key), () => null)
}

/** Every pass the portal can open: the three demo aspirants plus Quick Sign-Up passes. */
export function useAllStudents(): DemoStudent[] {
  const members = useDemo((s) => s.members)
  return useMemo(() => [...demoStudents, ...members], [members])
}

/** The aspirant this tab is viewing as. Defaults to the first demo aspirant, so there is never a login wall. */
export function useActiveStudent(): DemoStudent {
  const id = useSessionValue(STUDENT_SESSION_KEY)
  const all = useAllStudents()
  return all.find((s) => s.id === id) ?? all[0]
}

export const session = {
  switchStudent: (id: string) => writeSession(STUDENT_SESSION_KEY, id),
  read: readSession,
  write: (key: string, value: string | null) => writeSession(key, value),
}
