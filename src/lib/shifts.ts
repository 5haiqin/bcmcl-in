import { addOns, seedEnquiries, shifts, type AddOn, type DemoStudent, type Shift, type ShiftId } from '../data/libraryConfig'
import type { Enquiry } from '../store/demoStore'

const seededRefs = new Set(seedEnquiries.map((e) => e.ref))

export function shiftById(id: ShiftId): Shift {
  return shifts.find((s) => s.id === id) ?? shifts[0]
}

/** Seats still open in a shift: the published count, less bookings and passes made in this demo. */
export function seatsOpen(shift: Shift, enquiries: Enquiry[], members: DemoStudent[]): number {
  const booked = enquiries.filter((e) => e.shift === shift.id && !seededRefs.has(e.ref)).length + members.filter((m) => m.shift === shift.id).length
  return Math.max(0, shift.seatsOpen - booked)
}

/** Picks the first free desk code for a shift (A01–A36 for desks, C01–C12 for cabins). */
export function allotDesk(shiftId: ShiftId, taken: Iterable<string>): string {
  const shift = shiftById(shiftId)
  const used = new Set(taken)
  const codes = Array.from({ length: shift.deskCount }, (_, i) => `${shift.deskPrefix}${String(i + 1).padStart(2, '0')}`)
  // Start from the back half so booked desks look spread through the hall.
  const order = [...codes.slice(Math.floor(codes.length / 2)), ...codes.slice(0, Math.floor(codes.length / 2))]
  return order.find((c) => !used.has(c)) ?? codes[codes.length - 1]
}

export function monthlyTotal(shiftId: ShiftId, picked: AddOn['id'][]): number {
  return shiftById(shiftId).monthly + picked.reduce((n, id) => n + (addOns.find((a) => a.id === id)?.monthly ?? 0), 0)
}
