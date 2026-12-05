import type { KeyboardEvent, ReactNode } from 'react'
import { seats, type Seat, type ShiftId } from '../data/libraryConfig'
import { seatServesShift } from '../lib/seats'

export type SeatStatus = 'available' | 'reserved' | 'selected' | 'inactive'

interface PlanProps {
  shift: ShiftId
  reserved: Set<string>
  selected: string | null
  onSelect: (seatId: string) => void
}

function statusOf(seat: Seat, { shift, reserved, selected }: Omit<PlanProps, 'onSelect'>): SeatStatus {
  if (!seatServesShift(seat, shift)) return 'inactive'
  if (selected === seat.id) return 'selected'
  if (reserved.has(seat.id)) return 'reserved'
  return 'available'
}

const statusWord: Record<SeatStatus, string> = {
  available: 'available',
  reserved: 'reserved in this shift',
  selected: 'selected',
  inactive: 'not offered in this shift',
}

function SeatGlyph({ seat, x, y, w = 64, h = 30, props }: { seat: Seat; x: number; y: number; w?: number; h?: number; props: PlanProps }) {
  const status = statusOf(seat, props)
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      props.onSelect(seat.id)
    }
  }
  return (
    <g
      className="seat"
      data-status={status}
      role="button"
      tabIndex={0}
      aria-label={`Seat ${seat.id}, ${statusWord[status]}`}
      aria-pressed={status === 'selected'}
      onClick={() => props.onSelect(seat.id)}
      onKeyDown={onKey}
    >
      <rect className="seat-ring" x={x - 3.5} y={y - 3.5} width={w + 7} height={h + 7} rx={5} />
      <rect className="seat-box" x={x} y={y} width={w} height={h} rx={3} />
      <text className="seat-label" x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle">
        {seat.id}
      </text>
    </g>
  )
}

const byZone = (zone: Seat['zone']) => seats.filter((s) => s.zone === zone)

/* ------------------------------------------------------------------ */
/* Rooms                                                               */
/* ------------------------------------------------------------------ */

function HallPlan(props: PlanProps) {
  const hall = byZone('hall')
  return (
    <svg viewBox="0 0 460 430" className="block h-auto w-full" aria-label="Quiet Study Hall floor plan">
      {/* north wall with windows */}
      <path className="plan-wall" d="M10 10H60M110 10H180M230 10H300M350 10H450V420H10V10" />
      {[60, 180, 300].map((x) => (
        <g key={x}>
          <path className="plan-thin" d={`M${x} 7.5H${x + 50}M${x} 12.5H${x + 50}`} />
        </g>
      ))}
      <text className="plan-label" x="24" y="40">
        Quiet Study Hall
      </text>
      <text className="plan-meta" x="24" y="54">
        A01–A24 · AC · 6 desks × 4
      </text>
      {/* north arrow */}
      <g transform="translate(424 36)">
        <circle r="11" className="plan-thin" />
        <path d="M0-8L4 4 0 1-4 4Z" fill="#181A18" />
        <text className="plan-meta" y="-14" textAnchor="middle">
          N
        </text>
      </g>
      {Array.from({ length: 6 }).map((_, r) => {
        const y = 78 + r * 56
        return (
          <g key={r}>
            <rect x="36" y={y} width="388" height="9" rx="1.5" fill="#E6DFD1" stroke="#C9BFAC" strokeWidth=".8" />
            {[0, 1, 2, 3].map((i) => {
              const seat = hall[r * 4 + i]
              const x = 44 + i * 96
              return (
                <g key={seat.id}>
                  {seat.lamp && <circle cx={x + 32} cy={y + 4.5} r="2.6" fill="#A85324" fillOpacity=".75" />}
                  <SeatGlyph seat={seat} x={x} y={y + 15} w={64} h={28} props={props} />
                </g>
              )
            })}
          </g>
        )
      })}
      {/* door to lobby */}
      <path className="plan-thin" d="M10 400a22 22 0 0 0 22-22" />
      <path className="plan-thin" d="M10 378H32" strokeDasharray="2 2" />
    </svg>
  )
}

function CabinPlan(props: PlanProps) {
  const cabins = byZone('cabin')
  return (
    <svg viewBox="0 0 270 430" className="block h-auto w-full" aria-label="Dedicated Cabin Zone floor plan">
      <path className="plan-wall" d="M10 10H260V420H10Z" />
      <text className="plan-label" x="22" y="40">
        Cabin Zone
      </text>
      <text className="plan-meta" x="22" y="54">
        C01–C12 · 24×7 only
      </text>
      {Array.from({ length: 6 }).map((_, r) => {
        const y = 72 + r * 56
        return (
          <g key={r}>
            {[0, 1].map((c) => {
              const seat = cabins[c * 6 + r]
              const x = c === 0 ? 10 : 150
              return (
                <g key={seat.id}>
                  <rect x={x} y={y} width="110" height="56" fill="none" stroke="#C9BFAC" strokeWidth=".9" />
                  {/* desk along the outer wall */}
                  <rect x={c === 0 ? x + 4 : x + 96} y={y + 6} width="10" height="44" fill="#E6DFD1" stroke="#C9BFAC" strokeWidth=".7" />
                  <circle cx={c === 0 ? x + 9 : x + 101} cy={y + 13} r="2.4" fill="#A85324" fillOpacity=".75" />
                  <SeatGlyph seat={seat} x={c === 0 ? x + 24 : x + 22} y={y + 13} w={64} h={30} props={props} />
                </g>
              )
            })}
          </g>
        )
      })}
      <text className="plan-meta" x="135" y="410" textAnchor="middle">
        corridor
      </text>
    </svg>
  )
}

function BayPlan(props: PlanProps) {
  const bay = byZone('bay')
  return (
    <svg viewBox="0 0 460 210" className="block h-auto w-full" aria-label="Reading and Newspaper Bay floor plan">
      {/* south wall with long window */}
      <path className="plan-wall" d="M10 10H450V200H360M110 200H10V10" />
      <path className="plan-thin" d="M110 197.5H360M110 202.5H360" />
      <text className="plan-label" x="22" y="36">
        Reading &amp; Newspaper Bay
      </text>
      <text className="plan-meta" x="22" y="50">
        R01–R12 · daylit
      </text>
      {/* newspaper racks */}
      <g transform="translate(396 22)">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} className="plan-thin" d={`M0 ${i * 6}h40`} />
        ))}
        <text className="plan-meta" x="20" y="32" textAnchor="middle">
          racks
        </text>
      </g>
      {/* centre table: R07–R12 */}
      <rect x="40" y="70" width="380" height="9" rx="1.5" fill="#E6DFD1" stroke="#C9BFAC" strokeWidth=".8" />
      {bay.slice(6).map((seat, i) => (
        <g key={seat.id}>
          {seat.lamp && <circle cx={52 + i * 62 + 25} cy={74.5} r="2.4" fill="#A85324" fillOpacity=".75" />}
          <SeatGlyph seat={seat} x={52 + i * 62} y={86} w={50} h={28} props={props} />
        </g>
      ))}
      {/* window bench: R01–R06 */}
      <rect x="40" y="174" width="380" height="9" rx="1.5" fill="#E6DFD1" stroke="#C9BFAC" strokeWidth=".8" />
      {bay.slice(0, 6).map((seat, i) => (
        <SeatGlyph key={seat.id} seat={seat} x={52 + i * 62} y={138} w={50} h={28} props={props} />
      ))}
    </svg>
  )
}

function ServicesPlan() {
  return (
    <svg viewBox="0 0 270 210" className="block h-auto w-full" aria-label="Entrance, front desk and lockers">
      <path className="plan-wall" d="M10 10H260V200H150M90 200H10V10" />
      <text className="plan-label" x="22" y="36">
        Lobby
      </text>
      {/* front desk */}
      <rect x="22" y="56" width="92" height="22" rx="2" fill="#E3EBE5" stroke="#1B4332" strokeOpacity=".55" strokeWidth=".9" />
      <text className="plan-meta" x="68" y="70" textAnchor="middle">
        front desk
      </text>
      {/* lockers */}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={140 + i * 14} y="56" width="12" height="22" fill="none" stroke="#525752" strokeWidth=".7" />
      ))}
      <text className="plan-meta" x="196" y="92" textAnchor="middle">
        locker bank 3
      </text>
      {/* RO water */}
      <circle cx="40" cy="120" r="9" fill="none" stroke="#525752" strokeWidth=".8" />
      <path d="M40 114c2.5 3 3.5 4.6 3.5 6.2a3.5 3.5 0 0 1-7 0c0-1.6 1-3.2 3.5-6.2Z" fill="#525752" fillOpacity=".7" />
      <text className="plan-meta" x="56" y="123">
        RO water
      </text>
      {/* washroom */}
      <rect x="176" y="108" width="72" height="40" fill="none" stroke="#525752" strokeWidth=".8" />
      <text className="plan-meta" x="212" y="126" textAnchor="middle">
        accessible
      </text>
      <text className="plan-meta" x="212" y="138" textAnchor="middle">
        washroom
      </text>
      {/* entrance + ramp */}
      <path d="M100 206h40" stroke="#1B4332" strokeWidth="2" />
      <path d="M120 186v-18m0 0l-5 6m5-6l5 6" stroke="#1B4332" strokeWidth="1.2" fill="none" />
      <text className="plan-meta" x="120" y="160" textAnchor="middle">
        entrance · ramp
      </text>
    </svg>
  )
}

/** The full ground-floor plan, laid out like an architect’s sheet. */
export function FloorPlan(props: PlanProps & { titleBlock?: ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-md border border-rule-strong bg-[#F3EFE6]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <pattern id="seat-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="#EFE6DA" />
            <line x1="0" y1="0" x2="0" y2="6" stroke="#A85324" strokeOpacity=".38" strokeWidth="1.6" />
          </pattern>
        </defs>
      </svg>
      <div className="drafting-grid absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="relative grid gap-0 p-3 sm:p-5 md:grid-cols-[46fr_27fr]">
        <HallPlan {...props} />
        <div className="md:-ml-[2px]">
          <CabinPlan {...props} />
        </div>
        <div className="-mt-[2px]">
          <BayPlan {...props} />
        </div>
        <div className="-mt-[2px] hidden md:-ml-[2px] md:block">
          <ServicesPlan />
        </div>
      </div>
      {props.titleBlock}
    </div>
  )
}

export function SeatLegend() {
  const items: { label: string; status: SeatStatus }[] = [
    { label: 'Available', status: 'available' },
    { label: 'Reserved', status: 'reserved' },
    { label: 'Your selection', status: 'selected' },
    { label: 'Not in this shift', status: 'inactive' },
  ]
  return (
    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.82rem] text-ink-soft">
      {items.map((i) => (
        <li key={i.status} className="flex items-center gap-2">
          <svg width="22" height="14" aria-hidden="true" className="seat" data-status={i.status}>
            <rect className="seat-box" x="1" y="1" width="20" height="12" rx="2" />
          </svg>
          {i.label}
        </li>
      ))}
      <li className="flex items-center gap-2">
        <svg width="10" height="10" aria-hidden="true">
          <circle cx="5" cy="5" r="3" fill="#A85324" fillOpacity=".75" />
        </svg>
        Reading lamp
      </li>
    </ul>
  )
}
