import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CircleAlert, MessageCircle, Printer, RotateCcw } from 'lucide-react'
import { addOns, library, plans, seatZones, shiftOptions, type AddOn, type PlanId, type TargetExam } from '../data/libraryConfig'
import { actions, useDemo, type Enquiry } from '../store/demoStore'
import { formatDate, formatTime, inr } from '../lib/format'
import { freeSeatsFor, isSeatFreeFor, planById, seatById, shiftOptionById } from '../lib/seats'
import { SiteLayout, whatsappLink } from '../components/SiteChrome'
import { CrestSeal } from '../components/Crest'

const exams: TargetExam[] = ['WBCS', 'SSC', 'RRB', 'Banking', 'UPSC', 'Other']
const ALLOT = 'allot'

interface FormState {
  name: string
  mobile: string
  email: string
  exam: TargetExam | ''
  plan: PlanId
  shiftOption: string
  seat: string
  addOns: AddOn['id'][]
}

type Errors = Partial<Record<keyof FormState, string>>

function validate(f: FormState, enquiries: Enquiry[]): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 3) e.name = 'Enter your full name as on your photo ID.'
  const digits = f.mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
  if (!/^[6-9]\d{9}$/.test(digits)) e.mobile = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.'
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = 'Enter a valid email address, or leave it blank.'
  if (!f.exam) e.exam = 'Choose the exam you are preparing for.'
  if (!f.shiftOption) e.shiftOption = 'Choose a shift.'
  if (!f.seat) e.seat = 'Choose a desk, or let the front desk allot one.'
  else if (f.seat !== ALLOT && !isSeatFreeFor(f.seat, f.shiftOption, enquiries)) e.seat = `Desk ${f.seat} is not free in this shift any more. Choose another.`
  return e
}

function makeRef(existing: Enquiry[]): string {
  const year = new Date().getFullYear()
  for (;;) {
    const ref = `BCMCL-${year}-${Math.floor(1000 + Math.random() * 9000)}`
    if (!existing.some((e) => e.ref === ref)) return ref
  }
}

export default function Admission() {
  const [params] = useSearchParams()
  const enquiries = useDemo((s) => s.enquiries)
  const formRef = useRef<HTMLFormElement>(null)

  const initial = useMemo<FormState>(() => {
    const opt = shiftOptionById(params.get('shift') ?? '')
    const planParam = params.get('plan') as PlanId | null
    const plan: PlanId = opt?.plan ?? (plans.some((p) => p.id === planParam) ? planParam! : 'single')
    const shiftOption = opt?.id ?? shiftOptions.find((o) => o.plan === plan)!.id
    const seatParam = (params.get('seat') ?? '').toUpperCase()
    return {
      name: '',
      mobile: '',
      email: '',
      exam: '',
      plan,
      shiftOption,
      seat: seatById(seatParam) ? seatParam : '',
      addOns: [],
    }
  }, [])

  const [form, setForm] = useState<FormState>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState<Enquiry | null>(null)
  const prefilledSeat = useRef(initial.seat)

  // Re-sync when arriving from the seat map with new query params.
  useEffect(() => {
    const opt = shiftOptionById(params.get('shift') ?? '')
    const seat = (params.get('seat') ?? '').toUpperCase()
    const planParam = params.get('plan') as PlanId | null
    if (opt || seatById(seat) || planParam) {
      setForm((f) => {
        const plan = opt?.plan ?? (planParam && plans.some((p) => p.id === planParam) ? planParam : f.plan)
        const shiftOption = opt?.id ?? (shiftOptionById(f.shiftOption)?.plan === plan ? f.shiftOption : shiftOptions.find((o) => o.plan === plan)!.id)
        return { ...f, plan, shiftOption, seat: seatById(seat) ? seat : f.seat }
      })
      if (seatById(seat)) prefilledSeat.current = seat
    }
  }, [params])

  const plan = planById(form.plan)
  const planShiftOptions = shiftOptions.filter((o) => o.plan === form.plan)
  const freeSeats = useMemo(() => freeSeatsFor(form.shiftOption, enquiries), [form.shiftOption, enquiries])
  const seatList = form.seat && form.seat !== ALLOT && !freeSeats.some((s) => s.id === form.seat) ? [...freeSeats, seatById(form.seat)!] : freeSeats
  const seatTaken = !!form.seat && form.seat !== ALLOT && !isSeatFreeFor(form.seat, form.shiftOption, enquiries)

  const addOnTotal = form.addOns.reduce((sum, id) => sum + (addOns.find((a) => a.id === id)?.monthly ?? 0), 0)
  const monthly = plan.monthly + addOnTotal
  const dueToday = monthly + library.securityDeposit

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const choosePlan = (id: PlanId, scroll = false) => {
    setForm((f) => {
      const keepShift = shiftOptionById(f.shiftOption)?.plan === id
      const shiftOption = keepShift ? f.shiftOption : shiftOptions.find((o) => o.plan === id)!.id
      const seat = f.seat === ALLOT || (f.seat && isSeatFreeFor(f.seat, shiftOption, enquiries)) ? f.seat : ''
      return { ...f, plan: id, shiftOption, seat }
    })
    if (scroll) document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const chooseShift = (id: string) => {
    setForm((f) => ({ ...f, shiftOption: id, seat: f.seat === ALLOT || (f.seat && isSeatFreeFor(f.seat, id, enquiries)) ? f.seat : '' }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(form, enquiries)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const digits = form.mobile.replace(/\D/g, '').slice(-10)
    const enquiry: Enquiry = {
      ref: makeRef(enquiries),
      name: form.name.trim(),
      mobile: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
      email: form.email.trim(),
      exam: form.exam as TargetExam,
      shiftOption: form.shiftOption,
      seat: form.seat === ALLOT ? '' : form.seat,
      addOns: form.addOns,
      plan: form.plan,
      monthly,
      submittedAt: Date.now(),
      status: 'Pending Review',
    }
    actions.addEnquiry(enquiry)
    setSubmitted(enquiry)
    requestAnimationFrame(() => document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const reset = () => {
    setSubmitted(null)
    setForm({ ...initial, seat: '' })
    setErrors({})
  }

  return (
    <SiteLayout>
      <section className="border-b border-rule">
        <div className="shell pb-12 pt-12 sm:pt-16">
          <h1 className="text-[2.8rem] sm:text-[3.6rem]">Admission &amp; Fees</h1>
          <p className="mt-4 max-w-2xl text-[1.08rem] leading-relaxed text-ink-soft">
            Monthly plans with no admission charge and no hidden extras. Reserve a desk online in two minutes, then complete admission at the front desk with a photo ID and two passport photographs.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((p) => {
              const active = p.id === form.plan
              return (
                <article key={p.id} className={`relative flex flex-col rounded-md border bg-alabaster p-6 transition-colors ${active ? 'border-forest shadow-[inset_0_0_0_1px_var(--color-forest)]' : 'border-rule-strong'}`}>
                  {p.id === 'double' && <span className="absolute -top-2.5 right-5 rounded-sm bg-ochre px-2 py-0.5 text-[0.72rem] font-semibold text-alabaster">Most chosen</span>}
                  <h2 className="font-sans text-[1.05rem] font-semibold tracking-normal">{p.name}</h2>
                  <p className="mono text-[0.78rem] text-ink-soft">{p.hours}</p>
                  <p className="mt-4 font-display text-[2.6rem] leading-none tracking-[-0.02em]">
                    {inr(p.monthly)}
                    <span className="ml-1 font-sans text-[0.9rem] tracking-normal text-ink-soft">/ month</span>
                  </p>
                  <p className="mt-4 text-[0.92rem] leading-snug text-ink-soft">{p.summary}</p>
                  <ul className="mt-4 space-y-1.5 border-t border-rule pt-4 text-[0.88rem]">
                    {p.includes.map((i) => (
                      <li key={i} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-available" />
                        {i}
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => choosePlan(p.id, true)} className={`btn mt-6 w-full ${active ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={active}>
                    {active ? 'Selected' : 'Select Plan'}
                  </button>
                </article>
              )
            })}
          </div>

          <div className="mt-4 grid gap-px overflow-hidden rounded-md border border-rule-strong bg-rule sm:grid-cols-3">
            {addOns.map((a) => (
              <div key={a.id} className="bg-parchment/70 p-5">
                <p className="text-[0.95rem] font-semibold">
                  {a.name} <span className="mono text-forest">+{inr(a.monthly)}/mo</span>
                </p>
                <p className="mt-1 text-[0.86rem] text-ink-soft">{a.detail}</p>
              </div>
            ))}
            <div className="bg-parchment/70 p-5">
              <p className="text-[0.95rem] font-semibold">
                Security deposit <span className="mono text-forest">{inr(library.securityDeposit)}</span>
              </p>
              <p className="mt-1 text-[0.86rem] text-ink-soft">Paid once, refunded in full when you leave and return your locker key and ID card.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="apply" className="scroll-mt-24 py-14 sm:py-16" aria-labelledby="apply-title">
        <div className="shell">
          {submitted ? (
            <Slip enquiry={submitted} onReset={reset} />
          ) : (
            <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
              <div>
                <h2 id="apply-title" className="text-[2.2rem] sm:text-[2.6rem]">
                  Reserve your desk
                </h2>
                <p className="mt-2 text-ink-soft">The desk is held for three days while you visit the front desk to complete admission.</p>
                {prefilledSeat.current && form.seat === prefilledSeat.current && !seatTaken && (
                  <p className="mt-4 flex items-center gap-2 rounded-sm border border-forest/25 bg-forest-tint px-3 py-2 text-[0.9rem] text-forest">
                    <Check className="h-4 w-4" />
                    Desk <span className="mono font-semibold">{form.seat}</span> from the seat map is filled in below.
                  </p>
                )}

                <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" error={errors.name} className="sm:col-span-2">
                    <input name="name" className="field" autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} aria-invalid={!!errors.name} placeholder="As on your Aadhaar or college ID" />
                  </Field>
                  <Field label="Mobile number" error={errors.mobile}>
                    <div className="flex">
                      <span className="mono inline-flex items-center rounded-l-sm border border-r-0 border-rule-strong bg-parchment px-3 text-[0.9rem] text-ink-soft">+91</span>
                      <input name="mobile" className="field rounded-l-none" inputMode="numeric" autoComplete="tel-national" value={form.mobile} onChange={(e) => update('mobile', e.target.value)} aria-invalid={!!errors.mobile} placeholder="98xxxxxxxx" maxLength={14} />
                    </div>
                  </Field>
                  <Field label="Email" hint="Optional" error={errors.email}>
                    <input name="email" type="email" className="field" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} aria-invalid={!!errors.email} placeholder="you@example.com" />
                  </Field>
                  <Field label="Target exam" error={errors.exam}>
                    <select name="exam" className="field" value={form.exam} onChange={(e) => update('exam', e.target.value as TargetExam)} aria-invalid={!!errors.exam}>
                      <option value="">Choose an exam</option>
                      {exams.map((x) => (
                        <option key={x} value={x}>
                          {x}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Plan">
                    <select name="plan" className="field" value={form.plan} onChange={(e) => choosePlan(e.target.value as PlanId)}>
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {inr(p.monthly)}/month
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Preferred shift" error={errors.shiftOption}>
                    <select name="shiftOption" className="field" value={form.shiftOption} onChange={(e) => chooseShift(e.target.value)} aria-invalid={!!errors.shiftOption}>
                      {planShiftOptions.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Seat number" hint={`${freeSeats.length} free in this shift`} error={errors.seat ?? (seatTaken ? `Desk ${form.seat} is taken in this shift. Choose another.` : undefined)}>
                    <select name="seat" className="field mono" value={form.seat} onChange={(e) => update('seat', e.target.value)} aria-invalid={!!errors.seat || seatTaken}>
                      <option value="">Choose a desk</option>
                      <option value={ALLOT}>Let the front desk allot one</option>
                      {seatZones.map((z) => {
                        const list = seatList.filter((s) => s.zone === z.id)
                        if (!list.length) return null
                        return (
                          <optgroup key={z.id} label={z.name}>
                            {list.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.id}
                                {!freeSeats.includes(s) ? ' (taken)' : ''}
                              </option>
                            ))}
                          </optgroup>
                        )
                      })}
                    </select>
                  </Field>
                  <fieldset className="sm:col-span-2">
                    <legend className="label">Add-ons</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {addOns.map((a) => {
                        const on = form.addOns.includes(a.id)
                        return (
                          <label key={a.id} className={`flex cursor-pointer gap-3 rounded-sm border p-3.5 transition-colors ${on ? 'border-forest bg-forest-tint/60' : 'border-rule-strong bg-alabaster hover:border-ink-soft'}`}>
                            <input
                              type="checkbox"
                              className="mt-1 h-4 w-4 accent-[var(--color-forest)]"
                              checked={on}
                              onChange={() => update('addOns', on ? form.addOns.filter((x) => x !== a.id) : [...form.addOns, a.id])}
                            />
                            <span>
                              <span className="block text-[0.93rem] font-semibold">
                                {a.name} <span className="mono font-normal text-forest">+{inr(a.monthly)}</span>
                              </span>
                              <span className="block text-[0.82rem] text-ink-soft">{a.detail}</span>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                  </fieldset>
                  <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                    <button type="submit" className="btn btn-primary">
                      Reserve my desk
                    </button>
                    <p className="text-[0.82rem] text-ink-soft">No payment is taken online.</p>
                  </div>
                  {Object.values(errors).some(Boolean) && (
                    <p role="alert" className="flex items-center gap-2 text-[0.9rem] text-live sm:col-span-2">
                      <CircleAlert className="h-4 w-4" />
                      Check the highlighted fields and try again.
                    </p>
                  )}
                </form>
              </div>

              <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Fee breakdown">
                <div className="rounded-md border border-rule-strong bg-alabaster">
                  <div className="border-b border-rule px-6 py-4">
                    <h3 className="font-sans text-[1rem] font-semibold tracking-normal">Fee breakdown</h3>
                    <p className="text-[0.82rem] text-ink-soft">Updates as you choose.</p>
                  </div>
                  <dl className="space-y-3 px-6 py-5 text-[0.94rem]">
                    <Row label={`${plan.name} plan`} value={inr(plan.monthly)} />
                    {form.addOns.map((id) => {
                      const a = addOns.find((x) => x.id === id)!
                      return <Row key={id} label={a.name} value={`+${inr(a.monthly)}`} />
                    })}
                    <Row label="Monthly fee" value={inr(monthly)} strong />
                    <Row label="Refundable security deposit" value={inr(library.securityDeposit)} muted />
                  </dl>
                  <div className="flex items-baseline justify-between border-t border-rule bg-parchment/60 px-6 py-5">
                    <span className="text-[0.95rem] font-semibold">Payable on joining</span>
                    <span className="font-display text-[2rem] leading-none">{inr(dueToday)}</span>
                  </div>
                  <div className="space-y-1.5 border-t border-rule px-6 py-4 text-[0.84rem] text-ink-soft">
                    <p>
                      Shift: <span className="text-ink">{shiftOptionById(form.shiftOption)?.label}</span>
                    </p>
                    <p>
                      Desk: <span className="mono text-ink">{form.seat === ALLOT ? 'allotted at the desk' : form.seat || 'not chosen yet'}</span>
                    </p>
                    <p>
                      Not sure? <Link to="/#seats" className="link">Browse the seat map</Link>
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  )
}

function Field({ label, hint, error, children, className = '' }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="block">
        <span className="label flex items-baseline justify-between gap-2">
          <span>{label}</span>
          {hint && <span className="text-[0.78rem] font-normal text-ink-soft">{hint}</span>}
        </span>
        {children}
      </label>
      {error && <p className="mt-1.5 text-[0.82rem] text-live">{error}</p>}
    </div>
  )
}

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${strong ? 'border-t border-rule pt-3 font-semibold' : ''} ${muted ? 'text-ink-soft' : ''}`}>
      <dt>{label}</dt>
      <dd className="mono">{value}</dd>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Provisional slip                                                    */
/* ------------------------------------------------------------------ */

function Slip({ enquiry, onReset }: { enquiry: Enquiry; onReset: () => void }) {
  const plan = planById(enquiry.plan)
  const shift = shiftOptionById(enquiry.shiftOption)
  const seat = enquiry.seat ? seatById(enquiry.seat) : undefined
  const zone = seat ? seatZones.find((z) => z.id === seat.zone) : undefined
  const holdUntil = enquiry.submittedAt + 3 * 86_400_000
  const lines = enquiry.addOns.map((id) => addOns.find((a) => a.id === id)!)
  const message = [
    `Namaskar BCMCL, I have reserved a desk online.`,
    `Reference: ${enquiry.ref}`,
    `Name: ${enquiry.name}`,
    `Plan: ${plan.name}, ${shift?.label ?? ''}`,
    `Desk: ${enquiry.seat || 'to be allotted'}`,
    `Monthly fee: ${inr(enquiry.monthly)} + ${inr(library.securityDeposit)} refundable deposit`,
    `Please confirm my admission.`,
  ].join('\n')

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print-hide">
        <div>
          <h2 className="text-[2rem]">Your desk is held</h2>
          <p className="text-ink-soft">Show this slip at the front desk within three days. It is now visible to the library’s admin team.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print slip
          </button>
          <a className="btn btn-primary" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4" />
            Confirm on WhatsApp
          </a>
        </div>
      </div>

      <article className="print-area relative mx-auto max-w-3xl overflow-hidden rounded-md border border-ink/70 bg-alabaster" aria-label="Provisional seat reservation slip">
        <div className="m-2 rounded-sm border border-rule-strong">
          <header className="flex items-center gap-5 border-b-2 border-double border-ink/60 px-6 py-5 sm:px-8">
            <CrestSeal className="h-20 w-20 shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-[1.25rem] leading-tight sm:text-[1.45rem]">{library.name}</p>
              <p className="text-[0.8rem] text-ink-soft">{library.address.full}</p>
              <p className="mt-2 font-sans text-[0.95rem] font-bold text-forest">BCMCL Provisional Seat Reservation Slip</p>
            </div>
          </header>
          <div className="grid gap-px bg-rule sm:grid-cols-2">
            <SlipCell label="Reference ID" value={<span className="mono text-[1.25rem] font-semibold text-forest">{enquiry.ref}</span>} />
            <SlipCell label="Issued" value={<span className="mono">{formatDate(enquiry.submittedAt)} · {formatTime(enquiry.submittedAt)}</span>} />
            <SlipCell label="Applicant" value={enquiry.name} />
            <SlipCell label="Mobile" value={<span className="mono">{enquiry.mobile}</span>} />
            <SlipCell label="Target exam" value={enquiry.exam} />
            <SlipCell label="Email" value={enquiry.email || '—'} />
            <SlipCell label="Desk" value={<span><span className="mono text-[1.25rem] font-semibold">{enquiry.seat || 'To be allotted'}</span>{zone && <span className="ml-2 text-[0.85rem] text-ink-soft">{zone.name}</span>}</span>} />
            <SlipCell label="Shift" value={shift?.label ?? '—'} />
          </div>
          <table className="w-full border-t border-rule text-[0.92rem]">
            <caption className="sr-only">Fee summary</caption>
            <tbody className="divide-y divide-rule">
              <tr>
                <th scope="row" className="px-6 py-2.5 text-left font-normal sm:px-8">{plan.name} plan · monthly</th>
                <td className="mono px-6 py-2.5 text-right sm:px-8">{inr(plan.monthly)}</td>
              </tr>
              {lines.map((a) => (
                <tr key={a.id}>
                  <th scope="row" className="px-6 py-2.5 text-left font-normal sm:px-8">{a.name} · monthly</th>
                  <td className="mono px-6 py-2.5 text-right sm:px-8">{inr(a.monthly)}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="px-6 py-2.5 text-left font-normal sm:px-8">Refundable security deposit · once</th>
                <td className="mono px-6 py-2.5 text-right sm:px-8">{inr(library.securityDeposit)}</td>
              </tr>
              <tr className="bg-parchment/70 font-semibold">
                <th scope="row" className="px-6 py-3 text-left sm:px-8">Payable on joining</th>
                <td className="mono px-6 py-3 text-right text-[1.05rem] sm:px-8">{inr(enquiry.monthly + library.securityDeposit)}</td>
              </tr>
            </tbody>
          </table>
          <footer className="grid gap-6 border-t border-rule px-6 py-5 text-[0.82rem] text-ink-soft sm:grid-cols-[1fr_auto] sm:px-8">
            <ul className="list-disc space-y-1 pl-4">
              <li>
                Desk held until <span className="mono text-ink">{formatDate(holdUntil)}</span>. Bring a photo ID and two passport photographs.
              </li>
              <li>Pay at the front desk (7 AM – 9 PM) by cash or UPI to confirm admission.</li>
              <li>This slip is provisional and is not a fee receipt.</li>
            </ul>
            <div className="text-center">
              <div className="mx-auto h-12 w-36 border-b border-ink/50" />
              <p className="mt-1">Front Desk, BCMCL</p>
            </div>
          </footer>
        </div>
      </article>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print-hide">
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          <RotateCcw className="h-4 w-4" />
          Reserve another desk
        </button>
        <Link to="/admin?tab=enquiries" className="btn btn-ghost" target="_blank" rel="noopener">
          See it in the Admin Panel
        </Link>
      </div>
    </div>
  )
}

function SlipCell({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="bg-alabaster px-6 py-3 sm:px-8">
      <p className="text-[0.74rem] text-ink-soft">{label}</p>
      <div className="mt-0.5 text-[0.98rem] text-ink">{value}</div>
    </div>
  )
}
