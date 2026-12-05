import type { DemoStudent } from '../data/libraryConfig'
import { shiftById } from '../lib/shifts'
import { daysUntil, formatDate } from '../lib/format'
import { CrestMark } from './Crest'

/** Deterministic bars from the member ID, so each pass has its own scan strip. */
function ScanStrip({ code }: { code: string }) {
  let seed = [...code].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  const bars: { x: number; w: number }[] = []
  let x = 0
  while (x < 200) {
    seed = (seed * 1103515245 + 12345) >>> 0
    const w = 1 + (seed % 4)
    bars.push({ x, w })
    x += w + 1 + ((seed >> 5) % 3)
  }
  return (
    <svg viewBox="0 0 200 28" preserveAspectRatio="none" className="h-7 w-full" aria-hidden="true">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y="0" width={b.w} height="28" fill="#fff" opacity={i % 7 === 0 ? 0.55 : 0.9} />
      ))}
    </svg>
  )
}

/** Wallet-style membership pass on the dark surface. */
export function MemberCard({ student, className = '' }: { student: DemoStudent; className?: string }) {
  const shift = shiftById(student.shift)
  const left = daysUntil(student.feeValidTill)
  return (
    <div className={`relative overflow-hidden rounded-[1.25rem] bg-night p-5 text-white shadow-[var(--shadow-lift)] sm:p-6 ${className}`} aria-label={`Membership pass for ${student.name}`}>
      <div className="night-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[28px] border-brand/25" aria-hidden="true" />
      <div className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CrestMark className="h-8 w-8" />
            <div className="leading-tight">
              <p className="font-display text-[0.95rem] font-bold tracking-[-0.02em]">BCMCL Membership</p>
              <p className="text-[0.72rem] text-white/55">Burnpur, Asansol · Open 24×7</p>
            </div>
          </div>
          <span className={`chip ${left <= 10 ? 'bg-amber/20 text-amber' : 'bg-brand/25 text-brand-glow'}`}>
            <span className="mono">{left}</span> days left
          </span>
        </div>

        <p className="mt-6 font-display text-[1.6rem] font-semibold leading-none tracking-[-0.03em] sm:text-[1.85rem]">{student.name}</p>
        <p className="mono mt-1.5 text-[0.85rem] text-white/60">{student.id}</p>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
          <div className="min-w-0">
            <dt className="text-[0.7rem] text-white/50">Target</dt>
            <dd className="truncate text-[0.92rem] font-semibold">{student.exam}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.7rem] text-white/50">{shift.unit === 'cabin' ? 'Cabin' : 'Desk'}</dt>
            <dd className="mono text-[1.15rem] font-bold leading-tight text-brand-glow">{student.seat}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.7rem] text-white/50">Valid till</dt>
            <dd className="mono text-[0.86rem] font-semibold">{formatDate(student.feeValidTill, { day: 'numeric', month: 'short' })}</dd>
          </div>
        </dl>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[0.92rem] font-semibold">{shift.name}</p>
            <p className="mono text-[0.78rem] text-white/60">{shift.hours}</p>
          </div>
          <div className="w-28 shrink-0 opacity-90 sm:w-36">
            <ScanStrip code={student.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
