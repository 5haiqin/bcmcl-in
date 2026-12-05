import { useMemo, useState } from 'react'
import { Inbox } from 'lucide-react'
import { addOns } from '../../data/libraryConfig'
import { actions, enquiryStatuses, useDemo, type EnquiryStatus } from '../../store/demoStore'
import { inr, relativeTime } from '../../lib/format'
import { shiftById } from '../../lib/shifts'
import { toast } from '../../components/Toaster'

const tone: Record<EnquiryStatus, string> = {
  'Pending Review': 'bg-amber text-white border-amber',
  Contacted: 'bg-night text-white border-night',
  'Seat Confirmed': 'bg-brand text-white border-brand',
}
const dot: Record<EnquiryStatus, string> = {
  'Pending Review': 'bg-amber',
  Contacted: 'bg-night',
  'Seat Confirmed': 'bg-brand',
}

export function Enquiries() {
  const enquiries = useDemo((s) => s.enquiries)
  const [filter, setFilter] = useState<'All' | EnquiryStatus>('All')
  const sorted = useMemo(() => [...enquiries].sort((a, b) => b.submittedAt - a.submittedAt), [enquiries])
  const list = filter === 'All' ? sorted : sorted.filter((e) => e.status === filter)
  const counts = Object.fromEntries(enquiryStatuses.map((s) => [s, enquiries.filter((e) => e.status === s).length])) as Record<EnquiryStatus, number>
  const monthly = enquiries.filter((e) => e.status === 'Seat Confirmed').reduce((n, e) => n + e.monthly, 0)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[1.4rem] sm:text-[1.6rem]">Admission enquiries</h2>
          <p className="text-[0.9rem] text-ink-soft">Every form submitted on the Admission page lands here instantly. Update the status as you call each applicant.</p>
        </div>
        <p className="text-right text-[0.85rem] text-ink-soft">
          Confirmed fees per month
          <span className="mono block text-[1.5rem] font-semibold text-ink">{inr(monthly)}</span>
        </p>
      </div>

      <div role="radiogroup" aria-label="Filter by status" className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(['All', ...enquiryStatuses] as const).map((s) => {
          const on = filter === s
          const n = s === 'All' ? enquiries.length : counts[s]
          return (
            <button key={s} type="button" role="radio" aria-checked={on} onClick={() => setFilter(s)} className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${on ? 'border-brand bg-brand text-white' : 'border-line bg-card shadow-[var(--shadow-card)] hover:border-line-strong'}`}>
              <span className="flex items-center gap-2 text-[0.88rem] font-medium">
                {s !== 'All' && <span className={`h-2 w-2 rounded-full ${on ? 'bg-white' : dot[s]}`} />}
                {s === 'All' ? 'All enquiries' : s}
              </span>
              <span className="mono text-[1.15rem] font-semibold">{n}</span>
            </button>
          )
        })}
      </div>

      {list.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line-strong p-8 text-center">
          <Inbox className="mx-auto h-6 w-6 text-ink-soft" />
          <p className="mt-2 font-semibold">No enquiries marked “{filter}”.</p>
          <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => setFilter('All')}>
            Show all enquiries
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid gap-3">
          {list.map((e) => {
            const shift = shiftById(e.shift)
            const isNew = Date.now() - e.submittedAt < 15 * 60 * 1000
            return (
              <li key={e.ref} className="card p-4 sm:p-5">
                <div className="grid gap-4 lg:grid-cols-[1.1fr_1.3fr_auto] lg:items-center lg:gap-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mono text-[0.78rem] font-semibold text-amber">{e.ref}</span>
                      {isNew && <span className="rounded-full bg-live px-2 py-0.5 text-[0.68rem] font-bold text-white">New</span>}
                      <span className="text-[0.78rem] text-ink-soft">{relativeTime(e.submittedAt)}</span>
                    </div>
                    <p className="mt-1 text-[1.08rem] font-semibold">{e.name}</p>
                    <p className="mono text-[0.8rem] text-ink-soft">
                      {e.mobile}
                      {e.email && <span className="ml-2 font-sans">{e.email}</span>}
                    </p>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-5 gap-y-1.5 text-[0.86rem] sm:grid-cols-4 lg:grid-cols-2">
                    <div>
                      <dt className="text-[0.72rem] text-ink-soft">Exam</dt>
                      <dd className="font-medium">{e.exam}</dd>
                    </div>
                    <div>
                      <dt className="text-[0.72rem] text-ink-soft">{shift.unit === 'cabin' ? 'Cabin' : 'Desk'}</dt>
                      <dd className="mono font-semibold">{e.desk}</dd>
                    </div>
                    <div className="col-span-2 sm:col-span-1 lg:col-span-1">
                      <dt className="text-[0.72rem] text-ink-soft">Shift</dt>
                      <dd className="font-medium">
                        {shift.name}
                        <span className="mono block text-[0.74rem] font-normal text-ink-soft">{shift.hours}</span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.72rem] text-ink-soft">Monthly</dt>
                      <dd className="mono font-semibold">
                        {inr(e.monthly)}
                        {e.addOns.length > 0 && <span className="block font-sans text-[0.74rem] font-normal text-ink-soft">incl. {e.addOns.map((id) => addOns.find((a) => a.id === id)?.name.replace('Personal ', '')).join(', ')}</span>}
                      </dd>
                    </div>
                  </dl>
                  <div role="radiogroup" aria-label={`Status for ${e.name}`} className="flex flex-wrap gap-1.5 lg:flex-col lg:items-stretch">
                    {enquiryStatuses.map((s) => {
                      const on = e.status === s
                      return (
                        <button
                          key={s}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => {
                            if (on) return
                            actions.setEnquiryStatus(e.ref, s)
                            toast(`${e.name}: ${s}`, { detail: e.ref })
                          }}
                          className={`flex min-h-9 items-center gap-2 rounded-full border px-3 py-1.5 text-[0.8rem] font-semibold transition-colors ${on ? tone[s] : 'border-line-strong bg-canvas text-ink-soft hover:border-ink hover:text-ink'}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${on ? 'bg-white' : dot[s]}`} />
                          {s}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
