import { useState } from 'react'
import { CheckCircle2, FileText, XCircle } from 'lucide-react'
import { pyqVault, syllabus, type DemoStudent, type PyqPaper, type SyllabusKey } from '../../data/libraryConfig'
import { actions, emptyProgress, topicKey, useDemo } from '../../store/demoStore'
import { Modal } from '../../components/Modal'

const examKeys = Object.keys(syllabus) as SyllabusKey[]
const letters = ['A', 'B', 'C', 'D']

export function syllabusPercent(checked: string[] | undefined, exam: SyllabusKey): number {
  const total = syllabus[exam].reduce((n, g) => n + g.topics.length, 0)
  const done = syllabus[exam].reduce((n, g) => n + g.topics.filter((t) => checked?.includes(topicKey(g.title, t))).length, 0)
  return total ? Math.round((done / total) * 100) : 0
}

export function SyllabusPyq({ student }: { student: DemoStudent }) {
  const [exam, setExam] = useState<SyllabusKey>(student.syllabusKey)
  const [paper, setPaper] = useState<PyqPaper | null>(null)
  const progress = useDemo((s) => s.progress[student.id]) ?? emptyProgress()
  const checked = progress.syllabus[exam] ?? []
  const percent = syllabusPercent(checked, exam)

  return (
    <div>
      <div role="tablist" aria-label="Exam" className="scrollbar-none -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {examKeys.map((k) => (
          <button key={k} type="button" role="tab" aria-selected={exam === k} onClick={() => setExam(k)} className={`shrink-0 rounded-sm border px-3.5 py-2 text-[0.88rem] font-semibold transition-colors ${exam === k ? 'border-forest bg-forest text-alabaster' : 'border-rule-strong bg-alabaster hover:border-ink'}`}>
            {k}
            {k === student.syllabusKey && <span className={`ml-1.5 text-[0.7rem] font-normal ${exam === k ? 'text-alabaster/70' : 'text-ink-soft'}`}>your exam</span>}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-md border border-rule-strong bg-alabaster" aria-labelledby="syl-title">
          <div className="border-b border-rule p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 id="syl-title" className="text-[1.6rem]">
                  {exam} syllabus checklist
                </h2>
                <p className="text-[0.88rem] text-ink-soft">Tick a topic once you have finished one full round of it.</p>
              </div>
              <p className="mono text-[2.2rem] font-semibold leading-none text-forest" aria-live="polite">
                {percent}%
              </p>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-parchment" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Syllabus completion">
              <div className="h-full rounded-full bg-forest transition-[width] duration-300" style={{ width: `${percent}%` }} />
            </div>
          </div>
          <div className="divide-y divide-rule">
            {syllabus[exam].map((g) => {
              const done = g.topics.filter((t) => checked.includes(topicKey(g.title, t))).length
              return (
                <fieldset key={g.title} className="p-6">
                  <legend className="flex w-full items-baseline justify-between gap-3">
                    <span className="font-semibold">{g.title}</span>
                    <span className="mono text-[0.8rem] text-ink-soft">
                      {done}/{g.topics.length}
                    </span>
                  </legend>
                  <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                    {g.topics.map((t) => {
                      const key = topicKey(g.title, t)
                      const on = checked.includes(key)
                      return (
                        <li key={t}>
                          <label className={`flex cursor-pointer items-start gap-2.5 rounded-sm px-2 py-1.5 text-[0.92rem] transition-colors hover:bg-parchment/70 ${on ? 'text-ink-soft line-through decoration-forest/40' : ''}`}>
                            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-forest)]" checked={on} onChange={() => actions.toggleSyllabusTopic(student.id, exam, key)} />
                            {t}
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                </fieldset>
              )
            })}
          </div>
        </section>

        <section aria-labelledby="pyq-title">
          <h2 id="pyq-title" className="text-[1.6rem]">
            PYQ vault
          </h2>
          <p className="text-[0.88rem] text-ink-soft">Practice sets in the pattern of each paper. Full scanned papers are in the binders at the front desk.</p>
          <ul className="mt-4 grid gap-3">
            {pyqVault[exam].map((p) => (
              <li key={p.id} className="rounded-md border border-rule-strong bg-alabaster p-5">
                <div className="flex items-start gap-3">
                  <FileText className="mt-1 h-5 w-5 shrink-0 text-forest" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{p.title}</p>
                    <p className="mono mt-0.5 text-[0.76rem] text-ink-soft">
                      {p.stage} · {p.year} pattern · {p.questions.length} questions
                    </p>
                  </div>
                </div>
                <button type="button" className="btn btn-secondary btn-sm mt-4 w-full" onClick={() => setPaper(p)}>
                  Open Practice Preview
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <PracticeModal paper={paper} onClose={() => setPaper(null)} />
    </div>
  )
}

function PracticeModal({ paper, onClose }: { paper: PyqPaper | null; onClose: () => void }) {
  const [picked, setPicked] = useState<Record<number, number>>({})
  const [revealAll, setRevealAll] = useState(false)
  const close = () => {
    setPicked({})
    setRevealAll(false)
    onClose()
  }
  const answered = Object.keys(picked).length
  const correct = paper ? Object.entries(picked).filter(([i, v]) => paper.questions[Number(i)].answer === v).length : 0
  return (
    <Modal
      open={!!paper}
      onClose={close}
      title={paper?.title ?? ''}
      subtitle={paper && `${paper.stage} · ${paper.year} pattern · choose an option to check it`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[0.88rem] text-ink-soft">
            {answered ? (
              <>
                <span className="mono text-ink">{correct}</span> correct of <span className="mono text-ink">{answered}</span> tried
              </>
            ) : (
              'Tap an option to check your answer.'
            )}
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRevealAll((v) => !v)} aria-pressed={revealAll}>
            {revealAll ? 'Hide answers' : 'Show all answers'}
          </button>
        </div>
      }
    >
      {paper && (
        <ol className="space-y-7">
          {paper.questions.map((q, qi) => {
            const choice = picked[qi]
            const shown = revealAll || choice !== undefined
            return (
              <li key={qi}>
                <p className="font-semibold leading-snug">
                  <span className="mono mr-2 text-ink-soft">Q{qi + 1}.</span>
                  {q.q}
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, oi) => {
                    const isAnswer = oi === q.answer
                    const isChoice = choice === oi
                    const tone = shown && isAnswer ? 'border-available bg-forest-tint text-forest' : isChoice && !isAnswer ? 'border-live/50 bg-live-tint text-live' : 'border-rule-strong bg-paper hover:border-ink'
                    return (
                      <button key={oi} type="button" disabled={choice !== undefined} onClick={() => setPicked((p) => ({ ...p, [qi]: oi }))} className={`flex items-center gap-2.5 rounded-sm border px-3 py-2 text-left text-[0.92rem] transition-colors disabled:cursor-default ${tone}`}>
                        <span className="mono text-[0.78rem] font-bold">{letters[oi]}</span>
                        <span className="flex-1">{o}</span>
                        {shown && isAnswer && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                        {isChoice && !isAnswer && <XCircle className="h-4 w-4 shrink-0" />}
                      </button>
                    )
                  })}
                </div>
                {shown && <p className="mt-2 text-[0.86rem] text-ink-soft">{q.note}</p>}
              </li>
            )
          })}
        </ol>
      )}
    </Modal>
  )
}
