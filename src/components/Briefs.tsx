import { Link } from 'react-router-dom'
import { CalendarClock, ExternalLink, GraduationCap } from 'lucide-react'
import type { CurrentAffair, JobOpening } from '../data/libraryConfig'
import { closingLabel, daysUntil, formatDate, num } from '../lib/format'
import { Modal } from './Modal'

export function DeadlineBadge({ lastDate, className = '' }: { lastDate: string; className?: string }) {
  const d = daysUntil(lastDate)
  const tone = d < 0 ? 'bg-mist text-ink-soft border-line' : d <= 3 ? 'bg-live-tint text-live border-live/25' : d <= 10 ? 'bg-amber-tint text-amber border-amber/25' : 'bg-brand-tint text-brand border-brand/20'
  return (
    <span className={`mono inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[0.72rem] font-semibold ${tone} ${className}`}>
      <CalendarClock className="h-3 w-3" aria-hidden="true" />
      {closingLabel(lastDate)}
    </span>
  )
}

export function CategoryTag({ children }: { children: string }) {
  return <span className="inline-flex items-center rounded-full bg-mist px-2.5 py-0.5 text-[0.75rem] font-semibold text-ink-soft">{children}</span>
}

export function ExamCodes({ codes }: { codes: string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {codes.map((c) => (
        <span key={c} className="mono rounded-full border border-line px-2 py-px text-[0.68rem] text-ink-soft">
          {c}
        </span>
      ))}
    </span>
  )
}

export function AffairDrawer({ item, onClose, studentLink = true }: { item: CurrentAffair | null; onClose: () => void; studentLink?: boolean }) {
  return (
    <Modal
      open={!!item}
      onClose={onClose}
      variant="right"
      title={item?.title ?? ''}
      subtitle={item && <span>{item.category} brief · published {formatDate(item.date)}</span>}
      footer={
        studentLink && (
          <Link to="/student?tab=hub&view=affairs" className="btn btn-primary w-full sm:w-auto" onClick={onClose}>
            <GraduationCap className="h-4 w-4" />
            Bookmark it in the Student Portal
          </Link>
        )
      }
    >
      {item && (
        <div className="space-y-6">
          <ExamCodes codes={item.exams} />
          <p className="text-[1.05rem] leading-relaxed text-ink">{item.summary}</p>
          {item.keyFacts.length > 0 && (
            <div>
              <h3 className="font-sans text-sm font-semibold tracking-normal text-ink">Facts to revise with it</h3>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {item.keyFacts.map((f) => (
                  <li key={f} className="py-2.5 text-[0.95rem] text-ink-soft">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {item.source && <p className="text-sm text-ink-soft">Source: {item.source}</p>}
        </div>
      )}
    </Modal>
  )
}

export function JobDrawer({ job, onClose, studentLink = true }: { job: JobOpening | null; onClose: () => void; studentLink?: boolean }) {
  return (
    <Modal
      open={!!job}
      onClose={onClose}
      variant="right"
      title={job?.title ?? ''}
      subtitle={job?.organisation}
      footer={
        job && (
          <div className="flex flex-wrap gap-2">
            {studentLink && (
              <Link to="/student?tab=hub&view=jobs" className="btn btn-primary" onClick={onClose}>
                <GraduationCap className="h-4 w-4" />
                Track in Student Portal
              </Link>
            )}
            <a href={job.officialSite} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              Official website
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )
      }
    >
      {job && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono rounded-full bg-brand px-2.5 py-0.5 text-[0.72rem] font-semibold text-white">{job.body}</span>
            <DeadlineBadge lastDate={job.lastDate} />
          </div>
          <p className="text-[1.02rem] leading-relaxed text-ink">{job.summary}</p>
          <dl className="divide-y divide-line border-y border-line text-[0.92rem]">
            {[
              ['Vacancies', <span className="mono font-semibold">{num(job.vacancies)}</span>],
              ['Qualification', job.qualification],
              ['Age limit', job.ageLimit],
              ['Application fee', job.fee],
              ['Last date', <span className="mono">{formatDate(job.lastDate, { day: 'numeric', month: 'long', year: 'numeric' })}</span>],
              ...job.keyDates.map((k) => [k.label, k.value] as const),
            ].map(([label, value]) => (
              <div key={String(label)} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="rounded-lg bg-mist px-3 py-2.5 text-[0.82rem] text-ink-soft">
            This is a demonstration notice. Always confirm dates and eligibility on the official website before applying.
          </p>
        </div>
      )}
    </Modal>
  )
}
