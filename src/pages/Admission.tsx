import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, CircleAlert, ExternalLink, MessageCircle, Printer, RotateCcw, Wand2 } from 'lucide-react'
import { addOns, demoStudents, inclusions, library, shifts, type AddOn, type ShiftId, type TargetExam } from '../data/libraryConfig'
import { actions, useDemo, type Enquiry } from '../store/demoStore'
import { formatDate, formatTime, inr } from '../lib/format'
import { allotDesk, monthlyTotal, seatsOpen, shiftById } from '../lib/shifts'
import { SiteLayout, whatsappLink } from '../components/SiteChrome'
import { CrestSeal } from '../components/Crest'
import { toast } from '../components/Toaster'

const exams: TargetExam[] = ['WBCS', 'SSC', 'RRB', 'Banking', 'UPSC', 'Other']
const isShift = (v: string | null): v is ShiftId => !!v && shifts.some((s) => s.id === v)

interface FormState {
  name: string
  mobile: string
  email: string
  exam: TargetExam | ''
}
type Errors = Partial<Record<keyof FormState, string>>

const demoPeople = [
  { name: 'Ritika Sen', mobile: '98300 41276', email: 'ritika.sen@example.com', exam: 'WBCS' },
  { name: 'Sagnik Mondal', mobile: '97330 18452', email: 'sagnik.m@example.com', exam: 'SSC' },
  { name: 'Farhan Akhtar Ali', mobile: '90641 77210', email: '', exam: 'RRB' },
  { name: 'Debolina Roy', mobile: '83890 52617', email: 'debolina.roy@example.com', exam: 'Banking' },
] as const

function validate(f: FormState): Errors {
  const e: Errors = {}
  if (f.name.trim().length < 3) e.name = 'Enter your full name as on your photo ID.'
  const digits = f.mobile.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '')
  if (!/^[6-9]\d{9}$/.test(digits)) e.mobile = 'Enter a 10-digit Indian mobile number starting with 6, 7, 8 or 9.'
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) e.email = 'Enter a valid email address, or leave it blank.'
  if (!f.exam) e.exam = 'Choose the exam you are preparing for.'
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
  const { key } = useLocation()
  const enquiries = useDemo((s) => s.enquiries)
  const members = useDemo((s) => s.members)
  const formRef = useRef<HTMLFormElement>(null)

  const fromUrl = params.get('shift')
  const [shiftId, setShiftId] = useState<ShiftId>(isShift(fromUrl) ? fromUrl : 'morning')
  const [picked, setPicked] = useState<AddOn['id'][]>([])
  const [form, setForm] = useState<FormState>({ name: '', mobile: '', email: '', exam: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState<Enquiry | null>(null)

  useEffect(() => {
    document.title = 'Admission & Fees — BCMCL'
  }, [])
  useEffect(() => {
    if (isShift(fromUrl)) setShiftId(fromUrl)
  }, [fromUrl, key])

  const shift = shiftById(shiftId)
  const monthly = monthlyTotal(shiftId, picked)
  const dueToday = monthly + library.securityDeposit

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const fillDemo = () => {
    const p = demoPeople[Math.floor(Math.random() * demoPeople.length)]
    setForm({ name: p.name, mobile: p.mobile, email: p.email, exam: p.exam })
    setErrors({})
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    const digits = form.mobile.replace(/\D/g, '').slice(-10)
    const taken = [...enquiries.filter((x) => x.shift === shiftId).map((x) => x.desk), ...members.filter((m) => m.shift === shiftId).map((m) => m.seat), ...demoStudents.filter((s) => s.shift === shiftId).map((s) => s.seat)]
    const enquiry: Enquiry = {
      ref: makeRef(enquiries),
      name: form.name.trim(),
      mobile: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
      email: form.email.trim(),
      exam: form.exam as TargetExam,
      shift: shiftId,
      desk: allotDesk(shiftId, taken),
      addOns: picked,
      monthly,
      submittedAt: Date.now(),
      status: 'Pending Review',
    }
    actions.addEnquiry(enquiry)
    setSubmitted(enquiry)
    toast('Desk held for 3 days', { detail: `${enquiry.ref} · desk ${enquiry.desk}` })
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  const reset = () => {
    setSubmitted(null)
    setForm({ name: '', mobile: '', email: '', exam: '' })
    setPicked([])
    setErrors({})
  }

  if (submitted) {
    return (
      <SiteLayout>
        <div className="shell py-8 sm:py-12">
          <Slip enquiry={submitted} onReset={reset} />
        </div>
      </SiteLayout>
    )
  }

  return (
    <SiteLayout>
      <section className="border-b border-line bg-card">
        <div className="shell py-8 sm:py-12">
          <h1 className="text-[2.2rem] sm:text-[3rem]">Admission</h1>
          <p className="mt-2 max-w-2xl text-[1rem] text-ink-soft">Pick a shift, add what you need and reserve a desk in under a minute. No payment online; you pay at the front desk within three days.</p>
        </div>
      </section>

      <div className="shell grid gap-8 py-8 sm:py-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12">
        <div className="grid min-w-0 gap-9">
          {/* 1. Shift */}
          <section aria-labelledby="pick-shift">
            <StepTitle n={1} id="pick-shift" title="Pick a shift" />
            <div role="radiogroup" aria-labelledby="pick-shift" className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {shifts.map((s) => {
                const on = s.id === shiftId
                const left = seatsOpen(s, enquiries, members)
                return (
                  <motion.button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setShiftId(s.id)}
                    className={`relative flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${on ? 'border-brand bg-brand-tint/50 shadow-[inset_0_0_0_1px_var(--color-brand)]' : 'border-line bg-card shadow-[var(--shadow-card)] hover:border-line-strong'} ${s.unit === 'cabin' ? 'sm:col-span-2' : ''}`}
                  >
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-brand bg-brand text-white' : 'border-line-strong'}`}>{on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">{s.name}</span>
                      <span className="mono block text-[0.78rem] text-ink-soft">{s.hours}</span>
                    </span>
                    <span className="text-right">
                      <span className="mono block text-[1.15rem] font-bold leading-tight">{inr(s.monthly)}</span>
                      <span className={`block text-[0.74rem] ${left ? 'text-brand' : 'text-amber'}`}>
                        <span className="mono">{left}</span> {s.unit === 'cabin' ? 'cabins' : 'seats'} open
                      </span>
                    </span>
                  </motion.button>
                )
              })}
            </div>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-ink-soft">
              {inclusions.map((x) => (
                <span key={x} className="flex items-center gap-1">
                  <Check className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                  {x}
                </span>
              ))}
              <span>included with every shift</span>
            </p>
          </section>

          {/* 2. Add-ons */}
          <section aria-labelledby="pick-addons">
            <StepTitle n={2} id="pick-addons" title="Add-ons" note="Optional" />
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {addOns.map((a) => {
                const on = picked.includes(a.id)
                return (
                  <motion.button
                    key={a.id}
                    type="button"
                    role="switch"
                    aria-checked={on}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setPicked((p) => (on ? p.filter((x) => x !== a.id) : [...p, a.id]))}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${on ? 'border-brand bg-brand-tint/50 shadow-[inset_0_0_0_1px_var(--color-brand)]' : 'border-line bg-card shadow-[var(--shadow-card)] hover:border-line-strong'}`}
                  >
                    <span className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${on ? 'bg-brand' : 'bg-mist-deep'}`}>
                      <motion.span layout className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${on ? 'right-0.5' : 'left-0.5'}`} transition={{ type: 'spring', stiffness: 600, damping: 35 }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold leading-tight">{a.name}</span>
                      <span className="block text-[0.8rem] text-ink-soft">{a.detail}</span>
                    </span>
                    <span className="mono shrink-0 font-semibold text-brand">+{inr(a.monthly)}</span>
                  </motion.button>
                )
              })}
            </div>
          </section>

          {/* Fee breakdown on phones sits here, between choices and details */}
          <div className="lg:hidden">
            <FeeCard shiftId={shiftId} picked={picked} monthly={monthly} dueToday={dueToday} />
          </div>

          {/* 3. Details */}
          <section aria-labelledby="your-details">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <StepTitle n={3} id="your-details" title="Your details" />
              <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={fillDemo} className="btn btn-secondary btn-sm btn-pill">
                <Wand2 className="h-4 w-4 text-brand" />
                Fill Demo Details
              </motion.button>
            </div>
            <form ref={formRef} onSubmit={onSubmit} noValidate className="card mt-4 grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <Field label="Full name" error={errors.name} className="sm:col-span-2">
                <input name="name" className="field" autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} aria-invalid={!!errors.name} placeholder="As on your Aadhaar or college ID" />
              </Field>
              <Field label="Mobile number" error={errors.mobile}>
                <div className="flex">
                  <span className="mono inline-flex items-center rounded-l-[var(--radius-sm)] border border-r-0 border-line-strong bg-mist px-3 text-[0.9rem] text-ink-soft">+91</span>
                  <input name="mobile" className="field rounded-l-none" inputMode="numeric" autoComplete="tel-national" value={form.mobile} onChange={(e) => update('mobile', e.target.value)} aria-invalid={!!errors.mobile} placeholder="98xxxxxxxx" maxLength={14} />
                </div>
              </Field>
              <Field label="Email" hint="Optional" error={errors.email}>
                <input name="email" type="email" className="field" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} aria-invalid={!!errors.email} placeholder="you@example.com" />
              </Field>
              <Field label="Target exam" error={errors.exam} className="sm:col-span-2">
                <div role="radiogroup" aria-label="Target exam" className="flex flex-wrap gap-2">
                  {exams.map((x) => {
                    const on = form.exam === x
                    return (
                      <button key={x} type="button" role="radio" aria-checked={on} name={x === exams[0] ? 'exam' : undefined} onClick={() => update('exam', x)} className={`min-h-10 rounded-full border px-4 text-[0.88rem] font-semibold transition-colors ${on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-card text-ink-soft hover:border-ink hover:text-ink'}`}>
                        {x}
                      </button>
                    )
                  })}
                </div>
              </Field>
              <div className="grid gap-2 sm:col-span-2">
                {Object.values(errors).some(Boolean) && (
                  <p role="alert" className="flex items-center gap-2 text-[0.88rem] text-live">
                    <CircleAlert className="h-4 w-4" />
                    Check the highlighted fields, or tap Fill Demo Details.
                  </p>
                )}
                <motion.button whileTap={{ scale: 0.98 }} type="submit" className="btn btn-primary btn-lg w-full">
                  Reserve {shift.unit === 'cabin' ? 'cabin' : 'desk'} · <span className="mono">{inr(dueToday)}</span> on joining
                </motion.button>
                <p className="text-center text-[0.8rem] text-ink-soft">A {shift.unit} is allotted automatically and held for three days.</p>
              </div>
            </form>
          </section>
        </div>

        <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start" aria-label="Fee breakdown">
          <FeeCard shiftId={shiftId} picked={picked} monthly={monthly} dueToday={dueToday} />
        </aside>
      </div>
    </SiteLayout>
  )
}

function StepTitle({ n, id, title, note }: { n: number; id: string; title: string; note?: string }) {
  return (
    <h2 id={id} className="flex items-center gap-3 text-[1.35rem] sm:text-[1.5rem]">
      <span className="mono grid h-7 w-7 place-items-center rounded-full bg-night text-[0.8rem] font-bold text-white">{n}</span>
      {title}
      {note && <span className="font-sans text-[0.82rem] font-medium tracking-normal text-ink-soft">{note}</span>}
    </h2>
  )
}

function FeeCard({ shiftId, picked, monthly, dueToday }: { shiftId: ShiftId; picked: AddOn['id'][]; monthly: number; dueToday: number }) {
  const shift = shiftById(shiftId)
  return (
    <div className="overflow-hidden rounded-[1.25rem] bg-night text-white shadow-[var(--shadow-lift)]">
      <div className="px-5 pb-2 pt-5">
        <p className="text-[0.82rem] font-semibold text-white/55">Live fee breakdown</p>
        <p className="mt-1 font-display text-[1.2rem] font-semibold">{shift.name}</p>
        <p className="mono text-[0.8rem] text-white/55">{shift.hours}</p>
      </div>
      <dl className="space-y-2.5 px-5 py-4 text-[0.92rem]">
        <Row label="Monthly fee" value={inr(shift.monthly)} />
        {picked.map((id) => {
          const a = addOns.find((x) => x.id === id)!
          return <Row key={id} label={a.name} value={`+${inr(a.monthly)}`} />
        })}
        <Row label="Each month" value={inr(monthly)} strong />
        <Row label="Security deposit, refundable" value={inr(library.securityDeposit)} muted />
      </dl>
      <div className="flex items-baseline justify-between gap-4 border-t border-white/10 bg-white/[0.04] px-5 py-4">
        <span className="text-[0.92rem] font-semibold">Payable on joining</span>
        <motion.span key={dueToday} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mono text-[1.8rem] font-bold leading-none text-brand-glow">
          {inr(dueToday)}
        </motion.span>
      </div>
    </div>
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
    <div className={`flex items-baseline justify-between gap-4 ${strong ? 'border-t border-white/10 pt-2.5 font-semibold' : ''} ${muted ? 'text-white/55' : ''}`}>
      <dt>{label}</dt>
      <dd className="mono">{value}</dd>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Provisional slip                                                    */
/* ------------------------------------------------------------------ */

function Slip({ enquiry, onReset }: { enquiry: Enquiry; onReset: () => void }) {
  const shift = shiftById(enquiry.shift)
  const holdUntil = enquiry.submittedAt + 3 * 86_400_000
  const lines = enquiry.addOns.map((id) => addOns.find((a) => a.id === id)!)
  const message = [
    `Namaskar BCMCL, I have reserved a ${shift.unit} online.`,
    `Reference: ${enquiry.ref}`,
    `Name: ${enquiry.name}`,
    `Shift: ${shift.name}, ${shift.hours}`,
    `${shift.unit === 'cabin' ? 'Cabin' : 'Desk'}: ${enquiry.desk}`,
    `Monthly fee: ${inr(enquiry.monthly)} + ${inr(library.securityDeposit)} refundable deposit`,
    `Please confirm my admission.`,
  ].join('\n')

  return (
    <div>
      <div className="mb-6 print-hide">
        <p className="chip bg-brand-tint text-brand">
          <Check className="h-3.5 w-3.5" />
          Reserved
        </p>
        <h1 className="mt-3 text-[2rem] sm:text-[2.5rem]">Your {shift.unit} is held</h1>
        <p className="mt-1 text-ink-soft">Show this slip at the front desk within three days. The admin team can already see it.</p>
        <div className="mt-5 grid gap-2 sm:flex sm:flex-wrap">
          <motion.a whileTap={{ scale: 0.98 }} className="btn btn-primary" href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="h-4 w-4" />
            Confirm on WhatsApp
          </motion.a>
          <motion.button whileTap={{ scale: 0.98 }} type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print slip
          </motion.button>
          <a href="/admin?tab=enquiries" target="_blank" rel="noopener" className="btn btn-ghost">
            See it in the Admin Panel
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>

      <article className="print-area relative mx-auto max-w-3xl overflow-hidden rounded-[1.25rem] border border-line bg-card shadow-[var(--shadow-card)]" aria-label="Provisional seat reservation slip">
        <header className="flex items-center gap-4 bg-night px-5 py-5 text-white sm:gap-5 sm:px-8">
          <div className="rounded-full bg-white p-1">
            <CrestSeal className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-[1.05rem] font-semibold leading-tight sm:text-[1.35rem]">{library.name}</p>
            <p className="text-[0.76rem] text-white/60">{library.address.full}</p>
            <p className="mt-2 text-[0.88rem] font-bold text-brand-glow">Provisional Seat Reservation Slip</p>
          </div>
        </header>
        <div className="grid gap-px bg-line sm:grid-cols-2">
          <SlipCell label="Reference ID" value={<span className="mono text-[1.2rem] font-bold text-brand">{enquiry.ref}</span>} />
          <SlipCell label="Issued" value={<span className="mono">{formatDate(enquiry.submittedAt)} · {formatTime(enquiry.submittedAt)}</span>} />
          <SlipCell label="Applicant" value={enquiry.name} />
          <SlipCell label="Mobile" value={<span className="mono">{enquiry.mobile}</span>} />
          <SlipCell label="Target exam" value={enquiry.exam} />
          <SlipCell label="Email" value={enquiry.email || '—'} />
          <SlipCell label={shift.unit === 'cabin' ? 'Cabin' : 'Desk'} value={<span className="mono text-[1.2rem] font-bold">{enquiry.desk}</span>} />
          <SlipCell label="Shift" value={<span>{shift.name} <span className="mono text-[0.85rem] text-ink-soft">{shift.hours}</span></span>} />
        </div>
        <table className="w-full border-t border-line text-[0.9rem]">
          <caption className="sr-only">Fee summary</caption>
          <tbody className="divide-y divide-line">
            <tr>
              <th scope="row" className="px-5 py-2.5 text-left font-normal sm:px-8">{shift.name} · monthly</th>
              <td className="mono px-5 py-2.5 text-right sm:px-8">{inr(shift.monthly)}</td>
            </tr>
            {lines.map((a) => (
              <tr key={a.id}>
                <th scope="row" className="px-5 py-2.5 text-left font-normal sm:px-8">{a.name} · monthly</th>
                <td className="mono px-5 py-2.5 text-right sm:px-8">{inr(a.monthly)}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="px-5 py-2.5 text-left font-normal sm:px-8">Refundable security deposit · once</th>
              <td className="mono px-5 py-2.5 text-right sm:px-8">{inr(library.securityDeposit)}</td>
            </tr>
            <tr className="bg-mist font-semibold">
              <th scope="row" className="px-5 py-3 text-left sm:px-8">Payable on joining</th>
              <td className="mono px-5 py-3 text-right text-[1.05rem] sm:px-8">{inr(enquiry.monthly + library.securityDeposit)}</td>
            </tr>
          </tbody>
        </table>
        <footer className="grid gap-6 border-t border-line px-5 py-5 text-[0.8rem] text-ink-soft sm:grid-cols-[1fr_auto] sm:px-8">
          <ul className="list-disc space-y-1 pl-4">
            <li>
              Held until <span className="mono text-ink">{formatDate(holdUntil)}</span>. Bring a photo ID and two passport photographs.
            </li>
            <li>Pay at the front desk (7 AM – 9 PM) by cash or UPI to confirm admission.</li>
            <li>This slip is provisional and is not a fee receipt.</li>
          </ul>
          <div className="text-center">
            <div className="mx-auto h-10 w-36 border-b border-ink/40" />
            <p className="mt-1">Front Desk, BCMCL</p>
          </div>
        </footer>
      </article>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print-hide">
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          <RotateCcw className="h-4 w-4" />
          Reserve another
        </button>
        <Link to="/" className="btn btn-ghost">
          Back to home
        </Link>
      </div>
    </div>
  )
}

function SlipCell({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="bg-card px-5 py-3 sm:px-8">
      <p className="text-[0.72rem] text-ink-soft">{label}</p>
      <div className="mt-0.5 text-[0.96rem] text-ink">{value}</div>
    </div>
  )
}
