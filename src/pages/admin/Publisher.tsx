import { useState, type FormEvent, type ReactNode } from 'react'
import { CircleAlert, ExternalLink, Send, Sparkles, Trash2 } from 'lucide-react'
import { daysFromNow, type AffairCategory, type CurrentAffair, type ExamBody, type JobOpening } from '../../data/libraryConfig'
import { actions, localDateKey, uid, useDemo } from '../../store/demoStore'
import { formatDate, num } from '../../lib/format'
import { CategoryTag, DeadlineBadge } from '../../components/Briefs'
import { toast } from '../../components/Toaster'

const bodies: ExamBody[] = ['WBPSC/WBCS', 'SSC', 'RRB', 'Banking', 'UPSC']
const categories: AffairCategory[] = ['Polity', 'Economy', 'West Bengal', 'National', 'Science & Tech']
const examCodes = ['WBCS', 'SSC', 'RRB', 'Banking', 'UPSC']

/* Sample notices so the desk can demo publishing without typing. */
const sampleJobs = [
  {
    title: 'Junior Engineer (Civil, Mechanical & Electrical) Examination',
    body: 'SSC' as ExamBody,
    organisation: 'Staff Selection Commission',
    vacancies: '1765',
    qualification: 'Diploma or degree in Civil, Mechanical or Electrical Engineering, as the post requires',
    ageLimit: 'Up to 30 or 32 years depending on the post, relaxations as per rules',
    fee: '₹100; women, SC/ST, PwBD and ex-servicemen exempt',
    days: 16,
    summary: 'Recruitment of Junior Engineers for central ministries and departments through a two-paper computer-based examination.',
    officialSite: 'https://ssc.gov.in',
  },
  {
    title: 'Food Sub-Inspector Examination',
    body: 'WBPSC/WBCS' as ExamBody,
    organisation: 'West Bengal Public Service Commission',
    vacancies: '330',
    qualification: 'Graduate in any discipline; able to read, write and speak Bengali (or Nepali for hill areas)',
    ageLimit: '21–40 years, relaxations as per rules',
    fee: 'As listed in the official notification',
    days: 9,
    summary: 'Recruitment of Food Sub-Inspectors under the Food & Supplies Department, Government of West Bengal, through a written test and interview.',
    officialSite: 'https://wbpsc.gov.in',
  },
]

const sampleAffairs = [
  {
    title: 'Kolkata runs India’s first under-river metro line',
    category: 'West Bengal' as AffairCategory,
    exams: ['WBCS', 'SSC', 'RRB'],
    summary: 'The Howrah Maidan–Esplanade stretch of Kolkata Metro’s East–West corridor passes beneath the Hooghly, making it the first metro tunnel under a river in India.',
    keyFacts: 'Opened for passengers in March 2024\nPart of the Green Line (East–West Metro)\nHowrah station is the deepest metro station in India\nKolkata Metro began service in 1984, India’s first metro',
    source: 'Ministry of Railways',
  },
  {
    title: '23 August is observed as National Space Day',
    category: 'Science & Tech' as AffairCategory,
    exams: ['WBCS', 'UPSC', 'SSC', 'RRB'],
    summary: 'The day marks Chandrayaan-3’s Vikram lander touching down near the lunar south pole on 23 August 2023. The landing site is named Shiv Shakti Point.',
    keyFacts: 'India was the first nation to land near the lunar south pole\nFirst National Space Day was observed in 2024\nThe rover on Chandrayaan-3 was named Pragyan\nThe mission was launched on LVM3 from Sriharikota',
    source: 'ISRO',
  },
]

function Field({ label, children, hint, className = '' }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[0.78rem] text-ink-soft">{hint}</span>}
    </label>
  )
}

function FormError({ text }: { text: string }) {
  if (!text) return null
  return (
    <p role="alert" className="flex items-center gap-2 text-[0.88rem] text-live">
      <CircleAlert className="h-4 w-4" />
      {text}
    </p>
  )
}

function RemoveButton({ onRemove, label }: { onRemove: () => void; label: string }) {
  const [confirm, setConfirm] = useState(false)
  return confirm ? (
    <span className="flex items-center gap-1.5">
      <button type="button" className="btn btn-live btn-sm" onClick={onRemove}>
        Remove
      </button>
      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirm(false)}>
        Keep
      </button>
    </span>
  ) : (
    <button type="button" className="btn btn-ghost btn-sm text-ink-soft hover:text-live" onClick={() => setConfirm(true)} aria-label={`Remove ${label}`}>
      <Trash2 className="h-4 w-4" />
    </button>
  )
}

/* ------------------------------------------------------------------ */

const emptyJob = { title: '', body: 'WBPSC/WBCS' as ExamBody, organisation: '', vacancies: '', qualification: '', ageLimit: '', fee: '', lastDate: daysFromNow(21), summary: '', officialSite: '' }

function JobPublisher() {
  const jobs = useDemo((s) => s.jobs)
  const [f, setF] = useState(emptyJob)
  const [error, setError] = useState('')
  const [sample, setSample] = useState(0)
  const set = (k: keyof typeof emptyJob, v: string) => (setF((x) => ({ ...x, [k]: v })), setError(''))

  const fillSample = () => {
    const s = sampleJobs[sample % sampleJobs.length]
    setF({ ...s, lastDate: daysFromNow(s.days) })
    setSample((n) => n + 1)
    setError('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const vacancies = Number(f.vacancies)
    if (!f.title.trim() || !f.organisation.trim()) return setError('Add the post title and the recruiting organisation.')
    if (!Number.isFinite(vacancies) || vacancies <= 0) return setError('Vacancies must be a number above zero.')
    if (!f.lastDate) return setError('Set the last date to apply.')
    let site = f.officialSite.trim()
    if (site && !/^https?:\/\//.test(site)) site = `https://${site}`
    const job: JobOpening = {
      id: uid('job-'),
      title: f.title.trim(),
      body: f.body,
      organisation: f.organisation.trim(),
      vacancies,
      qualification: f.qualification.trim() || 'As listed in the official notification',
      ageLimit: f.ageLimit.trim() || 'As listed in the official notification',
      fee: f.fee.trim() || 'As listed in the official notification',
      lastDate: f.lastDate,
      summary: f.summary.trim() || `${f.organisation.trim()} has notified ${num(vacancies)} vacancies. Read the official notification before applying.`,
      keyDates: [
        { label: 'Posted by the BCMCL desk', value: formatDate(new Date()) },
        { label: 'Last date to apply', value: formatDate(f.lastDate) },
      ],
      officialSite: site || 'https://www.india.gov.in',
    }
    actions.publishJob(job)
    toast('Job opening published', { detail: 'It is now on the website ticker, the Openings board and in every Student Portal.' })
    setF({ ...emptyJob, lastDate: daysFromNow(21) })
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
      <form onSubmit={submit} noValidate className="grid content-start gap-4 rounded-md border border-rule-strong bg-alabaster p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-sans text-[1.05rem] font-semibold tracking-normal">New job opening</h3>
          <button type="button" className="btn btn-ghost btn-sm text-forest" onClick={fillSample}>
            <Sparkles className="h-4 w-4" />
            Fill a sample notice
          </button>
        </div>
        <Field label="Post / examination title">
          <input className="field" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Combined Graduate Level Examination" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Exam body">
            <select className="field" value={f.body} onChange={(e) => set('body', e.target.value)}>
              {bodies.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </Field>
          <Field label="Recruiting organisation">
            <input className="field" value={f.organisation} onChange={(e) => set('organisation', e.target.value)} placeholder="Staff Selection Commission" />
          </Field>
          <Field label="Vacancies">
            <input className="field mono" inputMode="numeric" value={f.vacancies} onChange={(e) => set('vacancies', e.target.value.replace(/[^\d]/g, ''))} placeholder="1200" />
          </Field>
          <Field label="Last date to apply">
            <input className="field mono" type="date" value={f.lastDate} min={localDateKey()} onChange={(e) => set('lastDate', e.target.value)} />
          </Field>
        </div>
        <Field label="Qualification">
          <input className="field" value={f.qualification} onChange={(e) => set('qualification', e.target.value)} placeholder="Graduate in any discipline" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Age limit">
            <input className="field" value={f.ageLimit} onChange={(e) => set('ageLimit', e.target.value)} placeholder="18–32 years" />
          </Field>
          <Field label="Application fee">
            <input className="field" value={f.fee} onChange={(e) => set('fee', e.target.value)} placeholder="₹100; exempt for women, SC/ST" />
          </Field>
        </div>
        <Field label="Short summary for students">
          <textarea className="field min-h-[4.5rem] resize-y" value={f.summary} onChange={(e) => set('summary', e.target.value)} />
        </Field>
        <Field label="Official website" hint="Students are sent here to read the full notification.">
          <input className="field mono" value={f.officialSite} onChange={(e) => set('officialSite', e.target.value)} placeholder="https://ssc.gov.in" />
        </Field>
        <FormError text={error} />
        <div>
          <button type="submit" className="btn btn-primary">
            <Send className="h-4 w-4" />
            Publish Job Opening
          </button>
        </div>
      </form>

      <LiveList title="On the Openings board" count={jobs.length} viewHref="/#openings">
        {jobs.map((j) => (
          <li key={j.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-[0.72rem] font-semibold text-ochre">{j.body}</p>
              <p className="font-semibold leading-snug">{j.title}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[0.78rem] text-ink-soft">
                <span className="mono">{num(j.vacancies)} posts</span>
                <DeadlineBadge lastDate={j.lastDate} />
              </div>
            </div>
            <RemoveButton
              label={j.title}
              onRemove={() => {
                actions.removeJob(j.id)
                toast('Job opening removed')
              }}
            />
          </li>
        ))}
      </LiveList>
    </div>
  )
}

/* ------------------------------------------------------------------ */

const emptyAffair = { title: '', category: 'National' as AffairCategory, exams: ['WBCS', 'SSC'] as string[], summary: '', keyFacts: '', source: '' }

function AffairPublisher() {
  const affairs = useDemo((s) => s.currentAffairs)
  const [f, setF] = useState(emptyAffair)
  const [error, setError] = useState('')
  const [sample, setSample] = useState(0)
  const set = <K extends keyof typeof emptyAffair>(k: K, v: (typeof emptyAffair)[K]) => (setF((x) => ({ ...x, [k]: v })), setError(''))

  const fillSample = () => {
    setF({ ...sampleAffairs[sample % sampleAffairs.length] })
    setSample((n) => n + 1)
    setError('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const facts = f.keyFacts
      .split('\n')
      .map((l) => l.replace(/^[-•*\s]+/, '').trim())
      .filter(Boolean)
    if (!f.title.trim()) return setError('Add a headline for the brief.')
    if (!f.summary.trim()) return setError('Write a two or three line summary.')
    if (!f.exams.length) return setError('Tag at least one exam.')
    const item: CurrentAffair = {
      id: uid('ca-'),
      title: f.title.trim(),
      category: f.category,
      exams: f.exams,
      date: localDateKey(),
      summary: f.summary.trim(),
      keyFacts: facts.length ? facts : [f.summary.trim()],
      source: f.source.trim() || undefined,
    }
    actions.publishAffair(item)
    toast('Brief published', { detail: 'It is now first in the Current Affairs list on the website and in the Student Portal.' })
    setF(emptyAffair)
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
      <form onSubmit={submit} noValidate className="grid content-start gap-4 rounded-md border border-rule-strong bg-alabaster p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-sans text-[1.05rem] font-semibold tracking-normal">New current affairs brief</h3>
          <button type="button" className="btn btn-ghost btn-sm text-forest" onClick={fillSample}>
            <Sparkles className="h-4 w-4" />
            Fill a sample brief
          </button>
        </div>
        <Field label="Headline">
          <input className="field" value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="What happened, in one line" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category">
            <select className="field" value={f.category} onChange={(e) => set('category', e.target.value as AffairCategory)}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <fieldset>
            <legend className="label">Useful for</legend>
            <div className="flex flex-wrap gap-1.5">
              {examCodes.map((c) => {
                const on = f.exams.includes(c)
                return (
                  <button key={c} type="button" aria-pressed={on} onClick={() => set('exams', on ? f.exams.filter((x) => x !== c) : [...f.exams, c])} className={`mono rounded-sm border px-2.5 py-1.5 text-[0.78rem] font-semibold transition-colors ${on ? 'border-forest bg-forest text-alabaster' : 'border-rule-strong bg-paper hover:border-ink'}`}>
                    {c}
                  </button>
                )
              })}
            </div>
          </fieldset>
        </div>
        <Field label="Summary">
          <textarea className="field min-h-[4.5rem] resize-y" value={f.summary} onChange={(e) => set('summary', e.target.value)} />
        </Field>
        <Field label="Key facts for revision" hint="One fact per line. Students see them as a checklist.">
          <textarea className="field min-h-[6rem] resize-y" value={f.keyFacts} onChange={(e) => set('keyFacts', e.target.value)} />
        </Field>
        <Field label="Source">
          <input className="field" value={f.source} onChange={(e) => set('source', e.target.value)} placeholder="Press Information Bureau" />
        </Field>
        <FormError text={error} />
        <div>
          <button type="submit" className="btn btn-primary">
            <Send className="h-4 w-4" />
            Publish Brief
          </button>
        </div>
      </form>

      <LiveList title="In the Current Affairs list" count={affairs.length} viewHref="/#updates">
        {affairs.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[0.75rem] text-ink-soft">
                <CategoryTag>{a.category}</CategoryTag>
                <span className="mono">{formatDate(a.date)}</span>
              </div>
              <p className="mt-1 font-semibold leading-snug">{a.title}</p>
            </div>
            <RemoveButton
              label={a.title}
              onRemove={() => {
                actions.removeAffair(a.id)
                toast('Brief removed')
              }}
            />
          </li>
        ))}
      </LiveList>
    </div>
  )
}

function LiveList({ title, count, viewHref, children }: { title: string; count: number; viewHref: string; children: ReactNode }) {
  return (
    <section className="flex max-h-[44rem] flex-col rounded-md border border-rule-strong bg-alabaster" aria-label={title}>
      <div className="flex items-center justify-between gap-3 border-b border-rule px-5 py-4">
        <h3 className="font-sans text-[1rem] font-semibold tracking-normal">
          {title} <span className="mono ml-1 text-ink-soft">{count}</span>
        </h3>
        <a href={viewHref} target="_blank" rel="noopener" className="link inline-flex items-center gap-1 text-[0.85rem] font-semibold">
          View on website
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
      <ul className="flex-1 divide-y divide-rule overflow-y-auto px-5">{children}</ul>
    </section>
  )
}

export function Publisher() {
  const [tab, setTab] = useState<'job' | 'affair'>('job')
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[1.7rem]">Publisher</h2>
          <p className="max-w-2xl text-[0.9rem] text-ink-soft">What you publish appears at once on the public website and in every open Student Portal — no refresh needed.</p>
        </div>
        <div role="tablist" aria-label="What to publish" className="inline-flex rounded-sm border border-rule-strong bg-alabaster p-1">
          {(
            [
              ['job', 'Job Opening'],
              ['affair', 'Current Affairs Brief'],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-[3px] px-4 py-2 text-[0.9rem] font-semibold transition-colors ${tab === id ? 'bg-forest text-alabaster' : 'text-ink-soft hover:text-ink'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6">{tab === 'job' ? <JobPublisher /> : <AffairPublisher />}</div>
    </div>
  )
}
