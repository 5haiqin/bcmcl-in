import { baseOccupancy, demoStudents, plans, seats, shiftOptions, shifts, type PlanId, type Seat, type ShiftId, type ZoneId } from '../data/libraryConfig'
import type { Enquiry } from '../store/demoStore'

function hash(input: string): number {
  let h = 2166136261
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) / 4294967295
}

/** Zones a shift can book: cabins belong to the 24×7 plan only. */
export function zonesForShift(shift: ShiftId): ZoneId[] {
  return shift === 'cabin' ? ['cabin'] : ['hall', 'bay']
}

export function seatServesShift(seat: Seat, shift: ShiftId): boolean {
  return zonesForShift(shift).includes(seat.zone)
}

/** Seats taken in a shift: a fixed demo pattern, the demo students' seats, and every admission enquiry. */
export function reservedSeats(shift: ShiftId, enquiries: Enquiry[]): Set<string> {
  const taken = new Set<string>()
  for (const seat of seats) {
    if (seatServesShift(seat, shift) && hash(`${seat.id}|${shift}`) < baseOccupancy[shift]) taken.add(seat.id)
  }
  for (const s of demoStudents) if (s.shift === shift) taken.add(s.seat)
  for (const e of enquiries) {
    const opt = shiftOptions.find((o) => o.id === e.shiftOption)
    if (opt?.covers.includes(shift) && e.seat) taken.add(e.seat)
  }
  return taken
}

export function isSeatFreeFor(seatId: string, shiftOptionId: string, enquiries: Enquiry[]): boolean {
  const opt = shiftOptions.find((o) => o.id === shiftOptionId)
  const seat = seats.find((s) => s.id === seatId)
  if (!opt || !seat) return false
  return opt.covers.every((sh) => seatServesShift(seat, sh) && !reservedSeats(sh, enquiries).has(seatId))
}

export function freeSeatsFor(shiftOptionId: string, enquiries: Enquiry[]): Seat[] {
  return seats.filter((s) => isSeatFreeFor(s.id, shiftOptionId, enquiries))
}

export function planForShift(shift: ShiftId): PlanId {
  return shift === 'night' ? 'night' : shift === 'cabin' ? 'cabin' : 'single'
}

export function planById(id: PlanId) {
  return plans.find((p) => p.id === id)!
}

export function shiftById(id: ShiftId) {
  return shifts.find((s) => s.id === id)!
}

export function shiftOptionById(id: string) {
  return shiftOptions.find((o) => o.id === id)
}

export function seatById(id: string) {
  return seats.find((s) => s.id === id)
}
