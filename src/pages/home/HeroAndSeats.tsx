import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Lamp, Lock, MapPin, Plug, ShieldCheck } from 'lucide-react'
import { imagery, library, seats, seatZones, shifts, stats, type ShiftId } from '../../data/libraryConfig'
import { useDemo } from '../../store/demoStore'
import { inr } from '../../lib/format'
import { planById, planForShift, reservedSeats, seatById, seatServesShift } from '../../lib/seats'
import { SmartImage } from '../../components/SmartImage'
import { FloorPlan, SeatLegend } from '../../components/SeatMap'

export function SectionHeading({ id, title, deck, aside, tone = 'ink' }: { id?: string; title: ReactNode; deck?: ReactNode; aside?: ReactNode; tone?: 'ink' | 'light' }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className={`text-[2.25rem] sm:text-[2.9rem] ${tone === 'light' ? 'text-alabaster' : ''}`}>
          {title}
        </h2>
        {deck && <p className={`mt-3 text-[1.05rem] leading-relaxed ${tone === 'light' ? 'text-alabaster/75' : 'text-ink-soft'}`}>{deck}</p>}
      </div>
      {aside}
    </div>
  )
}

function currentShift(date = new Date()): ShiftId {
  const h = date.getHours()
  if (h >= 6 && h < 12) return 'morning'
  if (h >= 12 && h < 18) return 'afternoon'
  if (h >= 18 && h < 22) return 'evening'
  return 'night'
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function Hero() {
  const enquiries = useDemo((s) => s.enquiries)
  const nowShift = currentShift()
  const free = useMemo(() => {
    const taken = reservedSeats(nowShift, enquiries)
    const pool = seats.filter((s) => seatServesShift(s, nowShift))
    return { free: pool.filter((s) => !taken.has(s.id)).length, total: pool.length }
  }, [enquiries, nowShift])
  const shift = shifts.find((s) => s.id === nowShift)!

  return (
    <section id="top" className="relative overflow-hidden border-b border-rule">
      <div className="drafting-grid pointer-events-none absolute inset-y-0 right-0 hidden w-[44%] opacity-60 lg:block" aria-hidden="true" />
      <div className="shell relative grid gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pb-20 lg:pt-20">
        <div className="lg:col-span-7">
          <p className="rise inline-flex items-center gap-2.5 rounded-full border border-rule-strong bg-alabaster py-1.5 pl-3 pr-4 text-[0.82rem] font-medium text-ink">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-available opacity-50 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-available" />
            </span>
            Open 24×7 · Purania Talaw, Narsingh Bandh, Burnpur
          </p>
          <h1
            className="rise mt-6 text-[2.85rem] leading-[0.98] tracking-[-0.03em] sm:text-[4rem] lg:text-[4.6rem] xl:text-[5.1rem]"
            style={{ animationDelay: '80ms', fontVariationSettings: '"opsz" 144', fontWeight: 380 }}
          >
            Bidhan Chandra Memorial Competition Library
          </h1>
          <p className="rise mt-6 max-w-[36rem] text-[1.12rem] leading-relaxed text-ink-soft sm:text-[1.2rem]" style={{ animationDelay: '180ms' }}>
            Burnpur, Asansol’s 24×7 self-study and exam-preparation sanctuary. A silent desk that is yours at any hour, a newspaper bay, and a live competitive quiz every Saturday.
          </p>
          <div className="rise mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: '260ms' }}>
            <Link to="/admission" className="btn btn-primary">
              Apply for Admission
            </Link>
            <Link to="/student" className="btn btn-secondary">
              Enter Student Portal
            </Link>
            <Link to="/admin" className="btn btn-ghost text-ink-soft">
              <ShieldCheck className="h-4 w-4 text-forest" />
              Admin / Quiz Master Demo
            </Link>
          </div>
        </div>

        <figure className="rise relative lg:col-span-5 lg:mt-2" style={{ animationDelay: '200ms' }}>
          <div className="absolute -right-3 -top-3 hidden h-full w-full rounded-md border border-rule-strong bg-parchment sm:block" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-md border border-rule-strong bg-parchment">
            <SmartImage src={imagery.hero.src} alt={imagery.hero.alt} loading="eager" className="aspect-[4/5] w-full sm:aspect-[5/5] lg:aspect-[4/5]" fallbackLabel={imagery.hero.caption} />
            <Link
              to="/#seats"
              className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-md border border-rule bg-alabaster/95 px-4 py-3 backdrop-blur transition-colors hover:border-forest sm:bottom-4 sm:left-4 sm:right-auto sm:min-w-[17rem]"
            >
              <span>
                <span className="block text-[0.78rem] text-ink-soft">Right now · {shift.label} shift</span>
                <span className="mt-0.5 block text-[0.98rem] font-semibold text-ink">
                  <span className="mono text-available">{free.free}</span> of <span className="mono">{free.total}</span> desks free
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            </Link>
          </div>
          <figcaption className="relative mt-3 flex items-center gap-2 font-display text-[0.95rem] italic text-ink-soft">
            <MapPin className="h-3.5 w-3.5 not-italic text-ochre" aria-hidden="true" />
            {imagery.hero.caption}
          </figcaption>
        </figure>
      </div>

      {/* Ledger of facts */}
      <div className="border-t border-rule bg-alabaster/60">
        <dl className="shell grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col border-rule py-6 sm:py-7 ${i % 2 ? 'border-l pl-5 sm:pl-8' : 'pr-4'} ${i >= 2 ? 'border-t lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l lg:pl-8' : ''}`}
            >
              <dt className="order-2 mt-1 text-[0.88rem] text-ink-soft">{s.label}</dt>
              <dd className="order-1 font-display text-[2rem] leading-none tracking-[-0.02em] sm:text-[2.5rem]" style={{ fontVariationSettings: '"opsz" 96' }}>
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Seat map section                                                    */
/* ------------------------------------------------------------------ */

export function SeatSection() {
  const navigate = useNavigate()
  const enquiries = useDemo((s) => s.enquiries)
  const [shift, setShift] = useState<ShiftId>('morning')
  const [selected, setSelected] = useState<string | null>(null)

  const reservedByShift = useMemo(() => {
    const out = {} as Record<ShiftId, Set<string>>
    shifts.forEach((s) => (out[s.id] = reservedSeats(s.id, enquiries)))
    return out
  }, [enquiries])
  const reserved = reservedByShift[shift]

  const freeCount = (id: ShiftId) => seats.filter((s) => seatServesShift(s, id) && !reservedByShift[id].has(s.id)).length

  const seat = selected ? seatById(selected) : undefined
  const seatStatus = seat ? (!seatServesShift(seat, shift) ? 'inactive' : reserved.has(seat.id) ? 'reserved' : 'available') : null
  const plan = planById(planForShift(shift))
  const shiftInfo = shifts.find((s) => s.id === shift)!
  const zone = seat ? seatZones.find((z) => z.id === seat.zone) : undefined
  const freeIn = seat ? shifts.filter((s) => seatServesShift(seat, s.id) && !reservedByShift[s.id].has(seat.id)) : []

  return (
    <section id="seats" aria-labelledby="seats-title" className="border-b border-rule py-16 sm:py-20">
      <div className="shell">
        <SectionHeading
          id="seats-title"
          title="Pick your desk in the reading hall"
          deck="Forty-eight desks across three rooms. Choose a shift to see which desks are free, then tap a green desk for its details and monthly fee."
          aside={<SeatLegend />}
        />

        <div role="tablist" aria-label="Shift" className="scrollbar-none -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {shifts.map((s) => {
            const active = s.id === shift
            return (
              <button
                key={s.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  setShift(s.id)
                  setSelected((cur) => (cur && seatById(cur) && seatServesShift(seatById(cur)!, s.id) ? cur : null))
                }}
                className={`shrink-0 rounded-sm border px-3.5 py-2 text-left transition-colors ${active ? 'border-forest bg-forest text-alabaster' : 'border-rule-strong bg-alabaster text-ink hover:border-ink'}`}
              >
                <span className="block text-[0.88rem] font-semibold">{s.tab}</span>
                <span className={`mono block text-[0.72rem] ${active ? 'text-alabaster/75' : 'text-available'}`}>{freeCount(s.id)} free</span>
              </button>
            )
          })}
        </div>

        <div className="mt-6">
          <FloorPlan
            shift={shift}
            reserved={reserved}
            selected={selected}
            onSelect={(id) => setSelected((cur) => (cur === id ? null : id))}
            titleBlock={
              <div className="relative hidden justify-end px-5 pb-5 md:flex">
                <dl className="mono grid grid-cols-[auto_auto] border border-ink/70 bg-alabaster text-[0.68rem] text-ink-soft [&>*]:border-ink/20 [&>*]:px-2.5 [&>*]:py-1 [&>dd]:border-l [&>dd]:text-ink [&>dt:not(:first-child)]:border-t [&>dd:not(:nth-child(2))]:border-t">
                  <dt>Sheet</dt>
                  <dd>Ground floor reading hall</dd>
                  <dt>Showing</dt>
                  <dd>{shiftInfo.label} · {shiftInfo.hours}</dd>
                  <dt>Seats</dt>
                  <dd>48 (A24 · C12 · R12)</dd>
                </dl>
              </div>
            }
          />
        </div>

        {/* Detail bar */}
        <div className="mt-4 rounded-md border border-rule-strong bg-alabaster" aria-live="polite">
          {!seat && <p className="px-5 py-4 text-[0.95rem] text-ink-soft">Select a green desk on the plan to see its details and monthly fee.</p>}
          {seat && zone && (
            <div className="grid gap-5 p-5 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-8">
              <div className="flex items-baseline gap-3">
                <span className="mono text-[2.2rem] font-semibold leading-none text-forest">{seat.id}</span>
                <span className="text-[0.9rem] text-ink-soft">{zone.name}</span>
              </div>
              <div className="min-w-0">
                {seatStatus === 'available' && (
                  <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.88rem] text-ink-soft">
                    <li className="flex items-center gap-1.5">
                      <Plug className="h-4 w-4 text-forest" />
                      {seat.socket}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Lamp className="h-4 w-4 text-forest" />
                      {seat.lamp ? 'Personal reading lamp' : 'Daylight seat, no lamp'}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Lock className="h-4 w-4 text-forest" />
                      {seat.lockerZone}
                    </li>
                    {seat.note && <li className="w-full text-ink">{seat.note}.</li>}
                  </ul>
                )}
                {seatStatus === 'reserved' && (
                  <div className="text-[0.92rem]">
                    <p className="font-semibold text-ink">
                      Taken in the {shiftInfo.label} shift.
                      {freeIn.length > 0 ? ' It is free in:' : ' It is taken in every shift right now.'}
                    </p>
                    {freeIn.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {freeIn.map((s) => (
                          <button key={s.id} type="button" className="btn btn-secondary btn-sm" onClick={() => setShift(s.id)}>
                            {s.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {seatStatus === 'inactive' && (
                  <div className="text-[0.92rem]">
                    <p className="font-semibold text-ink">{seat.zone === 'cabin' ? 'Cabins are reserved round the clock on the 24×7 plan.' : 'Hall and bay desks are booked by shift, not round the clock.'}</p>
                    <button type="button" className="btn btn-secondary btn-sm mt-2" onClick={() => setShift(seat.zone === 'cabin' ? 'cabin' : 'morning')}>
                      Show {seat.zone === 'cabin' ? '24×7 Dedicated Cabin' : 'Morning'} availability
                    </button>
                  </div>
                )}
              </div>
              {seatStatus === 'available' && (
                <div className="flex flex-col gap-3 border-t border-rule pt-4 sm:flex-row sm:items-center md:border-l md:border-t-0 md:pl-8 md:pt-0">
                  <div>
                    <p className="text-[0.78rem] text-ink-soft">
                      {plan.name} · {shiftInfo.hours}
                    </p>
                    <p className="font-display text-[1.7rem] leading-tight">
                      {inr(plan.monthly)}
                      <span className="font-sans text-[0.85rem] text-ink-soft"> / month</span>
                    </p>
                    <p className="text-[0.75rem] text-ink-soft">+ {inr(library.securityDeposit)} refundable deposit</p>
                  </div>
                  <button type="button" className="btn btn-primary" onClick={() => navigate(`/admission?seat=${seat.id}&shift=${shift}#apply`)}>
                    Reserve Seat #{seat.id}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
