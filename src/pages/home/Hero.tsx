import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, GraduationCap, ShieldCheck } from 'lucide-react'
import { imagery, inclusions, shifts, stats, type Shift } from '../../data/libraryConfig'
import { useDemo } from '../../store/demoStore'
import { seatsOpen } from '../../lib/shifts'
import { inr } from '../../lib/format'
import { SmartImage } from '../../components/SmartImage'
import { QuickSignUpButton } from '../../components/QuickSignUp'

export function SectionHead({ id, title, deck, aside, dark = false }: { id?: string; title: ReactNode; deck?: ReactNode; aside?: ReactNode; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        <h2 id={id} className={`text-[1.85rem] sm:text-[2.4rem] ${dark ? 'text-white' : ''}`}>
          {title}
        </h2>
        {deck && <p className={`mt-2 text-[0.98rem] ${dark ? 'text-white/65' : 'text-ink-soft'}`}>{deck}</p>}
      </div>
      {aside}
    </div>
  )
}

function useOpenSeats() {
  const enquiries = useDemo((s) => s.enquiries)
  const members = useDemo((s) => s.members)
  return (s: Shift) => seatsOpen(s, enquiries, members)
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

export function Hero() {
  const open = useOpenSeats()
  const total = shifts.reduce((n, s) => n + open(s), 0)
  const night = shifts.find((s) => s.id === 'night')!

  return (
    <section className="relative overflow-hidden bg-night text-white" aria-labelledby="hero-title">
      <div className="night-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="shell relative grid gap-9 pb-12 pt-7 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-14">
        <div>
          <p className="chip border border-white/15 bg-white/[0.06] py-1 text-[0.78rem] text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-glow" aria-hidden="true" />
            Open 24×7 · Burnpur, Asansol
          </p>
          <h1 id="hero-title" className="mt-5 text-[2.5rem] leading-[1.02] tracking-[-0.045em] sm:text-[3.5rem] lg:text-[4.15rem]">
            Quiet Desks. Disciplined Hours. Built for Govt Exams.
          </h1>
          <p className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-white/70">
            A self-study library for WBCS, SSC, RRB, banking and UPSC aspirants. Air-conditioned silent halls, a desk that stays yours every day, and a live quiz every Saturday night.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            <QuickSignUpButton className="btn btn-primary btn-lg btn-pill col-span-2" />
            <Link to="/student" className="btn btn-on-dark btn-lg btn-pill">
              <GraduationCap className="h-4 w-4" />
              Student Portal
            </Link>
            <Link to="/admin" className="btn btn-on-dark btn-lg btn-pill">
              <ShieldCheck className="h-4 w-4" />
              Admin Demo
            </Link>
          </div>

          <dl className="mt-9 grid grid-cols-2 overflow-hidden rounded-2xl border border-white/10 bg-night-card sm:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-4 py-3.5 lg:px-3 xl:px-4 ${i % 2 === 1 ? 'border-l border-white/10' : ''} ${i >= 2 ? 'border-t border-white/10 sm:border-t-0' : ''} ${i === 2 ? 'sm:border-l' : ''}`}>
                <dt className="text-[0.75rem] text-white/50">{s.label}</dt>
                <dd className="mono mt-0.5 whitespace-nowrap text-[1.2rem] font-bold tracking-[-0.03em] sm:text-[1.3rem] lg:text-[1.1rem] xl:text-[1.3rem]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="relative">
          <div className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-night-card">
            <SmartImage src={imagery.hero.src} alt={imagery.hero.alt} loading="eager" className="aspect-[4/3] w-full object-[50%_40%] sm:aspect-[16/11]" />
          </div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="absolute -bottom-4 left-3 right-3 flex items-center gap-3 rounded-2xl bg-card p-3 pr-4 text-ink shadow-[var(--shadow-lift)] sm:left-auto sm:right-5 sm:w-[19rem]"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-tint">
              <span className="mono text-[1.05rem] font-bold text-brand">{total}</span>
            </span>
            <span className="min-w-0 text-[0.86rem] leading-snug">
              <span className="block font-semibold">Seats open across 5 shifts</span>
              <span className="block text-ink-soft">
                Night Scholar has <span className="mono font-semibold text-ink">{open(night)}</span> left
              </span>
            </span>
          </motion.div>
        </figure>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Shifts & fees                                                       */
/* ------------------------------------------------------------------ */

export function ShiftsSection() {
  const open = useOpenSeats()
  return (
    <section className="pb-14 pt-16 lg:pb-20 lg:pt-20" aria-labelledby="shifts">
      <div className="shell">
        <SectionHead
          id="shifts"
          title="Shifts & fees"
          deck="Pick the hours that fit your day. Every desk comes with AC, a power socket, Wi-Fi and RO water."
          aside={
            <Link to="/admission" className="link text-[0.92rem] font-semibold">
              See add-ons and book
            </Link>
          }
        />
        <ul className="snap-row mt-7 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-4 lg:overflow-visible lg:px-0">
          {shifts.map((s) => (
            <li key={s.id} className="w-[80%] sm:w-[44%] lg:w-auto">
              <ShiftCard shift={s} open={open(s)} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.82rem] text-ink-soft">One-time refundable security deposit of ₹500. Fees are per month.</p>
      </div>
    </section>
  )
}

function ShiftCard({ shift, open }: { shift: Shift; open: number }) {
  const premium = shift.unit === 'cabin'
  const full = open === 0
  return (
    <article className={`flex h-full flex-col p-5 lg:p-4 ${premium ? 'card-dark' : 'card'}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[1.12rem] leading-tight">{shift.name}</h3>
        <span className={`chip shrink-0 ${full ? 'bg-amber-tint text-amber' : premium ? 'bg-brand/25 text-brand-glow' : 'bg-brand-tint text-brand'}`}>
          <span className="mono">{full ? 'Full' : open}</span>
          {!full && (shift.unit === 'cabin' ? (open === 1 ? 'cabin' : 'cabins') : 'open')}
        </span>
      </div>
      <p className={`mono mt-1 text-[0.82rem] ${premium ? 'text-white/60' : 'text-ink-soft'}`}>{shift.hours}</p>
      <p className="mt-5 flex items-baseline gap-1">
        <span className="mono text-[2rem] font-bold leading-none tracking-[-0.04em] lg:text-[1.7rem]">{inr(shift.monthly)}</span>
        <span className={`text-[0.82rem] ${premium ? 'text-white/55' : 'text-ink-soft'}`}>/ month</span>
      </p>
      <ul className="mt-5 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[0.82rem] lg:grid-cols-1">
        {inclusions.map((x) => (
          <li key={x} className="flex items-center gap-1.5">
            <Check className={`h-3.5 w-3.5 shrink-0 ${premium ? 'text-brand-glow' : 'text-brand'}`} aria-hidden="true" />
            {x}
          </li>
        ))}
      </ul>
      <p className={`mt-4 text-[0.8rem] leading-snug ${premium ? 'text-white/60' : 'text-ink-soft'}`}>{shift.extra}</p>
      <motion.div whileTap={{ scale: 0.98 }} className="mt-auto pt-5">
        <Link to={`/admission?shift=${shift.id}`} className={`btn w-full ${premium ? 'btn-white' : 'btn-primary'}`}>
          Book Shift
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>
    </article>
  )
}
