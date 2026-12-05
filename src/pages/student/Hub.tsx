import { useMemo, useState } from 'react'
import { Bookmark, BookmarkCheck, Briefcase, Newspaper, Search } from 'lucide-react'
import { SegmentedTabs } from '../../components/SegmentedTabs'
import type { AffairCategory, CurrentAffair, DemoStudent, ExamBody, JobOpening } from '../../data/libraryConfig'
import { actions, emptyProgress, useDemo } from '../../store/demoStore'
import { formatDate, num } from '../../lib/format'
import { AffairDrawer, CategoryTag, DeadlineBadge, ExamCodes, JobDrawer } from '../../components/Briefs'

const categories: ('All' | AffairCategory)[] = ['All', 'Polity', 'Economy', 'West Bengal', 'National', 'Science & Tech']
const bodies: ('All' | ExamBody)[] = ['All', 'WBPSC/WBCS', 'SSC', 'RRB', 'Banking', 'UPSC']

function Chips<T extends string>({ items, value, onChange, label }: { items: T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {items.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          onClick={() => onChange(c)}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[0.85rem] font-medium transition-colors ${value === c ? 'border-brand bg-brand text-white' : 'border-line-strong bg-card text-ink hover:border-ink'}`}
        >
          {c}
        </button>
      ))}
    </div>
  )
}

function BookmarkButton({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} aria-label={on ? `Remove bookmark: ${label}` : `Bookmark: ${label}`} title={on ? 'Remove bookmark' : 'Bookmark'} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors ${on ? 'border-amber bg-amber-tint text-amber' : 'border-line-strong text-ink-soft hover:border-ink hover:text-ink'}`}>
      {on ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
    </button>
  )
}

export function Hub({ student, view, onView }: { student: DemoStudent; view: 'affairs' | 'jobs'; onView: (v: 'affairs' | 'jobs') => void }) {
  const affairs = useDemo((s) => s.currentAffairs)
  const jobs = useDemo((s) => s.jobs)
  const progress = useDemo((s) => s.progress[student.id]) ?? emptyProgress()

  return (
    <div>
      <SegmentedTabs
        id="student-hub"
        label="Affairs and jobs"
        value={view}
        onChange={onView}
        items={[
          { id: 'affairs', label: `Current Affairs (${affairs.length})`, short: `Affairs (${affairs.length})`, icon: Newspaper },
          { id: 'jobs', label: `Govt Job Openings (${jobs.length})`, short: `Jobs (${jobs.length})`, icon: Briefcase },
        ]}
      />
      <div className="mt-6">{view === 'affairs' ? <AffairsTab student={student} affairs={affairs} bookmarks={progress.bookmarksCA} revised={progress.revisedCA} /> : <JobsTab student={student} jobs={jobs} bookmarks={progress.bookmarksJobs} />}</div>
    </div>
  )
}

function AffairsTab({ student, affairs, bookmarks, revised }: { student: DemoStudent; affairs: CurrentAffair[]; bookmarks: string[]; revised: string[] }) {
  const [cat, setCat] = useState<'All' | AffairCategory>('All')
  const [query, setQuery] = useState('')
  const [onlySaved, setOnlySaved] = useState(false)
  const [open, setOpen] = useState<CurrentAffair | null>(null)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return affairs.filter(
      (a) =>
        (cat === 'All' || a.category === cat) &&
        (!onlySaved || bookmarks.includes(a.id)) &&
        (!q || `${a.title} ${a.summary} ${a.keyFacts.join(' ')} ${a.exams.join(' ')}`.toLowerCase().includes(q)),
    )
  }, [affairs, cat, query, onlySaved, bookmarks])

  const revisedCount = affairs.filter((a) => revised.includes(a.id)).length

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Chips items={categories} value={cat} onChange={setCat} label="Category" />
        <div className="flex items-center gap-3">
          <label className="relative block w-full lg:w-72">
            <span className="sr-only">Search briefs</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input className="field pl-9" type="search" placeholder="Search briefs" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[0.88rem]">
            <input type="checkbox" className="h-4 w-4 accent-[var(--color-brand)]" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
            Bookmarked
          </label>
        </div>
      </div>
      <p className="mt-4 text-[0.85rem] text-ink-soft">
        Revised <span className="mono text-ink">{revisedCount}</span> of <span className="mono text-ink">{affairs.length}</span> · Bookmarked <span className="mono text-ink">{bookmarks.length}</span>
      </p>

      {list.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line-strong p-8 text-center">
          <p className="font-semibold">No briefs match these filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm mt-3"
            onClick={() => {
              setCat('All')
              setQuery('')
              setOnlySaved(false)
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3">
          {list.map((a) => {
            const isRevised = revised.includes(a.id)
            return (
              <li key={a.id} className={`rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)] transition-colors sm:p-5 ${isRevised ? 'border-line opacity-80' : 'border-line'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[0.78rem] text-ink-soft">
                      <CategoryTag>{a.category}</CategoryTag>
                      <span className="mono">{formatDate(a.date)}</span>
                      <ExamCodes codes={a.exams} />
                    </div>
                    <button type="button" onClick={() => setOpen(a)} className={`mt-2 text-left font-display text-[1.1rem] font-semibold leading-snug tracking-[-0.02em] hover:text-brand ${isRevised ? 'text-ink-soft' : ''}`}>
                      {a.title}
                    </button>
                    <p className="mt-1.5 line-clamp-2 text-[0.92rem] text-ink-soft">{a.summary}</p>
                  </div>
                  <BookmarkButton on={bookmarks.includes(a.id)} onClick={() => actions.toggleBookmarkCA(student.id, a.id)} label={a.title} />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <label className="flex cursor-pointer items-center gap-2 text-[0.88rem]">
                    <input type="checkbox" className="h-4 w-4 accent-[var(--color-brand)]" checked={isRevised} onChange={() => actions.toggleRevisedCA(student.id, a.id)} />
                    Mark revised
                  </label>
                  <button type="button" onClick={() => setOpen(a)} className="link text-[0.88rem] font-semibold">
                    Read brief &amp; key facts
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
      <AffairDrawer item={open} onClose={() => setOpen(null)} studentLink={false} />
    </div>
  )
}

function JobsTab({ student, jobs, bookmarks }: { student: DemoStudent; jobs: JobOpening[]; bookmarks: string[] }) {
  const [body, setBody] = useState<'All' | ExamBody>('All')
  const [onlySaved, setOnlySaved] = useState(false)
  const [open, setOpen] = useState<JobOpening | null>(null)
  const list = jobs.filter((j) => (body === 'All' || j.body === body) && (!onlySaved || bookmarks.includes(j.id)))

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Chips items={bodies} value={body} onChange={setBody} label="Exam body" />
        <label className="flex cursor-pointer items-center gap-2 text-[0.88rem]">
          <input type="checkbox" className="h-4 w-4 accent-[var(--color-brand)]" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
          Bookmarked only
        </label>
      </div>
      {list.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line-strong p-8 text-center">
          <p className="font-semibold">No openings match these filters.</p>
          <button
            type="button"
            className="btn btn-secondary btn-sm mt-3"
            onClick={() => {
              setBody('All')
              setOnlySaved(false)
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
        <ul className="mt-5 grid gap-3 md:hidden">
          {list.map((j) => (
            <li key={j.id} className="card p-4">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <span className="mono text-[0.72rem] font-semibold text-amber">{j.body}</span>
                  <p className="font-semibold leading-snug">{j.title}</p>
                  <p className="text-[0.8rem] text-ink-soft">{j.organisation}</p>
                </div>
                <BookmarkButton on={bookmarks.includes(j.id)} onClick={() => actions.toggleBookmarkJob(student.id, j.id)} label={j.title} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <DeadlineBadge lastDate={j.lastDate} />
                <span className="text-[0.8rem] text-ink-soft">
                  <span className="mono font-semibold text-ink">{num(j.vacancies)}</span> posts
                </span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm mt-3 w-full" onClick={() => setOpen(j)}>
                View Full Notification Brief
              </button>
            </li>
          ))}
        </ul>
        <div className="relative mt-5 hidden overflow-x-auto card md:block">
          <table className="w-full min-w-[46rem] text-left text-[0.92rem]">
            <caption className="sr-only">Government job openings</caption>
            <thead>
              <tr className="border-b border-line text-[0.76rem] text-ink-soft">
                <th scope="col" className="px-5 py-3 font-medium">Opening</th>
                <th scope="col" className="px-3 py-3 text-right font-medium">Vacancies</th>
                <th scope="col" className="px-3 py-3 font-medium">Qualification</th>
                <th scope="col" className="px-3 py-3 font-medium">Last date</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((j) => (
                <tr key={j.id} className="align-top">
                  <td className="px-5 py-4">
                    <span className="mono text-[0.72rem] font-semibold text-amber">{j.body}</span>
                    <p className="font-semibold leading-snug">{j.title}</p>
                    <p className="text-[0.8rem] text-ink-soft">{j.organisation}</p>
                  </td>
                  <td className="mono px-3 py-4 text-right font-semibold">{num(j.vacancies)}</td>
                  <td className="max-w-[16rem] px-3 py-4 text-[0.86rem] text-ink-soft">{j.qualification}</td>
                  <td className="px-3 py-4">
                    <DeadlineBadge lastDate={j.lastDate} />
                    <p className="mono mt-1 text-[0.75rem] text-ink-soft">{formatDate(j.lastDate)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <BookmarkButton on={bookmarks.includes(j.id)} onClick={() => actions.toggleBookmarkJob(student.id, j.id)} label={j.title} />
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOpen(j)}>
                        View Full Notification Brief
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
      <JobDrawer job={open} onClose={() => setOpen(null)} studentLink={false} />
    </div>
  )
}
