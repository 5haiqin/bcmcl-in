import { useEffect, useState, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, RefreshCw, Sparkles } from 'lucide-react'
import { library, type DemoStudent, type SyllabusKey } from '../data/libraryConfig'
import { actions, session, useAllStudents, useDemo } from '../store/demoStore'
import { allotDesk, seatsOpen, shiftById } from '../lib/shifts'
import { formatDate } from '../lib/format'
import { shifts } from '../data/libraryConfig'
import { Modal } from './Modal'
import { MemberCard } from './MemberCard'
import { toast } from './Toaster'

/* ------------------------------------------------------------------ */
/* Open/close state shared by every Quick Sign-Up button on the page   */
/* ------------------------------------------------------------------ */

let open = false
const listeners = new Set<() => void>()
const setOpen = (v: boolean) => {
  open = v
  listeners.forEach((l) => l())
}
const useOpen = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => open,
  )

/** This tab remembers the pass it issued, so a second tap shows it again instead of issuing another. */
const MY_PASS_KEY = 'bcmcl:my-pass'
const readMyPass = () => {
  try {
    return sessionStorage.getItem(MY_PASS_KEY)
  } catch {
    return null
  }
}
const writeMyPass = (id: string) => {
  try {
    sessionStorage.setItem(MY_PASS_KEY, id)
  } catch {
    /* ignore */
  }
}

const firstNames = ['Ananya', 'Sourav', 'Riya', 'Debjit', 'Tanushree', 'Arijit', 'Pooja', 'Subhajit', 'Nandini', 'Kunal', 'Ishita', 'Rahul']
const lastNames = ['Chatterjee', 'Mondal', 'Das', 'Ghosh', 'Roy', 'Paul', 'Mukherjee', 'Saha', 'Kumari', 'Singh', 'Bose', 'Hazra']
export const examChoices: SyllabusKey[] = ['WBCS', 'SSC CGL', 'RRB NTPC', 'IBPS PO', 'WBPSC', 'UPSC CSE']

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]
const isoDaysFromNow = (d: number) => {
  const t = new Date()
  t.setDate(t.getDate() + d)
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
}

function useIssuePass() {
  const enquiries = useDemo((s) => s.enquiries)
  const members = useDemo((s) => s.members)
  const everyone = useAllStudents()
  return () => {
    const withSeats = shifts.filter((s) => s.unit === 'desk' && seatsOpen(s, enquiries, members) > 0)
    const shift = withSeats.length ? pick(withSeats) : shifts[0]
    const taken = [...everyone.map((s) => s.seat), ...enquiries.map((e) => e.desk)]
    const exam = pick(examChoices)
    const year = String(new Date().getFullYear()).slice(2)
    const pass: DemoStudent = {
      id: `BCM-${year}-${String(400 + Math.floor(Math.random() * 590)).padStart(4, '0')}`,
      name: `${pick(firstNames)} ${pick(lastNames)}`,
      exam,
      syllabusKey: exam,
      seat: allotDesk(shift.id, taken),
      shift: shift.id,
      memberSince: isoDaysFromNow(0),
      feeValidTill: isoDaysFromNow(30),
      phone: `+91 9${Math.floor(100000000 + Math.random() * 899999999)}`,
      studyHistory: Array.from({ length: 14 }, () => 0),
    }
    actions.addMember(pass)
    session.switchStudent(pass.id)
    writeMyPass(pass.id)
    return pass
  }
}

/* ------------------------------------------------------------------ */
/* Trigger button                                                      */
/* ------------------------------------------------------------------ */

export function QuickSignUpButton({ className = 'btn btn-primary btn-pill btn-sm', label = 'Quick Sign-Up' }: { className?: string; label?: string }) {
  const members = useDemo((s) => s.members)
  const issue = useIssuePass()
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      className={className}
      onClick={() => {
        const mine = readMyPass()
        if (!mine || !members.some((m) => m.id === mine)) {
          const pass = issue()
          toast(`Pass ${pass.id} issued`, { detail: `${shiftById(pass.shift).name} shift · desk ${pass.seat}` })
        }
        setOpen(true)
      }}
    >
      <Sparkles className="h-4 w-4" aria-hidden="true" />
      {label}
    </motion.button>
  )
}

/* ------------------------------------------------------------------ */
/* The pass sheet, mounted once per layout                             */
/* ------------------------------------------------------------------ */

export function QuickSignUpSheet() {
  const isOpen = useOpen()
  const members = useDemo((s) => s.members)
  const navigate = useNavigate()
  const issue = useIssuePass()
  const myId = isOpen ? readMyPass() : null
  const pass = members.find((m) => m.id === myId)

  const [name, setName] = useState('')
  const [exam, setExam] = useState<SyllabusKey>('WBCS')
  useEffect(() => {
    if (pass) {
      setName(pass.name)
      setExam(pass.syllabusKey)
    }
  }, [pass?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => setOpen(false)
  const dirty = !!pass && (name.trim() !== pass.name || exam !== pass.syllabusKey)
  const save = () => {
    if (!pass || !name.trim()) return
    actions.updateMember(pass.id, { name: name.trim(), exam, syllabusKey: exam })
    toast('Pass updated', { detail: `${name.trim()} · ${exam}` })
  }

  return (
    <Modal
      open={isOpen && !!pass}
      onClose={close}
      title="Your membership pass is ready"
      subtitle="Demo pass, issued instantly. No form, no payment."
      width="max-w-lg"
      footer={
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            className="btn btn-primary btn-lg w-full"
            onClick={() => {
              if (dirty) save()
              if (pass) session.switchStudent(pass.id)
              close()
              navigate('/student')
            }}
          >
            Open Student Portal
            <ArrowRight className="h-4 w-4" />
          </motion.button>
          <button
            type="button"
            className="btn btn-ghost text-ink-soft"
            onClick={() => {
              const p = issue()
              toast(`Pass ${p.id} issued`, { detail: `${shiftById(p.shift).name} shift · desk ${p.seat}` })
            }}
          >
            <RefreshCw className="h-4 w-4" />
            New pass
          </button>
        </div>
      }
    >
      {pass && (
        <div className="grid gap-5">
          <MemberCard student={{ ...pass, name: name.trim() || pass.name, exam }} />
          <div className="rounded-xl border border-line bg-canvas p-4">
            <p className="text-[0.9rem] font-semibold">Quick edit (optional)</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1.3fr_1fr]">
              <label className="block">
                <span className="label">Name on pass</span>
                <input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="name" />
              </label>
              <label className="block">
                <span className="label">Target exam</span>
                <select className="field" value={exam} onChange={(e) => setExam(e.target.value as SyllabusKey)}>
                  {examChoices.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-[0.8rem] text-ink-soft">
                Valid till <span className="mono text-ink">{formatDate(pass.feeValidTill)}</span>. Pay the first month at the desk, {library.address.locality}.
              </p>
              <motion.button type="button" whileTap={{ scale: 0.98 }} disabled={!dirty || !name.trim()} onClick={save} className="btn btn-secondary btn-sm shrink-0">
                <Check className="h-4 w-4" />
                Save
              </motion.button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}
