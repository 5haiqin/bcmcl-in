import { useState, type FormEvent } from 'react'
import { Check, CircleAlert, Pencil, Plus, Trash2 } from 'lucide-react'
import type { QuizQuestion } from '../../data/libraryConfig'
import { actions, uid, useDemo } from '../../store/demoStore'
import { toast } from '../../components/Toaster'

const letters = ['A', 'B', 'C', 'D']
const blank = (): QuizQuestion => ({ id: uid('q-'), topic: '', question: '', options: ['', '', '', ''], answer: 0, explanation: '', active: true })

function QuestionForm({ initial, submitLabel, onSave, onCancel }: { initial: QuizQuestion; submitLabel: string; onSave: (q: QuizQuestion) => void; onCancel?: () => void }) {
  const [draft, setDraft] = useState<QuizQuestion>(initial)
  const [error, setError] = useState('')
  const set = <K extends keyof QuizQuestion>(k: K, v: QuizQuestion[K]) => {
    setDraft((d) => ({ ...d, [k]: v }))
    setError('')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean: QuizQuestion = {
      ...draft,
      topic: draft.topic.trim() || 'General Studies',
      question: draft.question.trim(),
      explanation: draft.explanation.trim(),
      options: draft.options.map((o) => o.trim()) as QuizQuestion['options'],
    }
    if (!clean.question) return setError('Write the question first.')
    if (clean.options.some((o) => !o)) return setError('Fill in all four options.')
    if (new Set(clean.options.map((o) => o.toLowerCase())).size < 4) return setError('Each option must be different.')
    onSave(clean)
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-[1fr_2.4fr]">
        <label className="block">
          <span className="label">Topic</span>
          <input className="field" value={draft.topic} onChange={(e) => set('topic', e.target.value)} placeholder="Indian Polity" />
        </label>
        <label className="block">
          <span className="label">Question</span>
          <textarea className="field min-h-[4.5rem] resize-y" value={draft.question} onChange={(e) => set('question', e.target.value)} placeholder="Type the question as students will read it" />
        </label>
      </div>
      <fieldset>
        <legend className="label">Options · select the correct answer</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {draft.options.map((o, i) => (
            <div key={i} className={`flex items-center gap-2 rounded-sm border bg-paper pl-2 transition-colors ${draft.answer === i ? 'border-available' : 'border-rule-strong'}`}>
              <label className="flex cursor-pointer items-center gap-1.5 pr-1" title={`Mark option ${letters[i]} correct`}>
                <input type="radio" name={`answer-${draft.id}`} className="h-4 w-4 accent-[var(--color-forest)]" checked={draft.answer === i} onChange={() => set('answer', i)} />
                <span className="mono text-[0.8rem] font-bold">{letters[i]}</span>
                <span className="sr-only">is the correct answer</span>
              </label>
              <input
                className="min-w-0 flex-1 bg-transparent py-2.5 pr-3 text-[0.95rem] outline-none"
                aria-label={`Option ${letters[i]}`}
                value={o}
                onChange={(e) => {
                  const options = [...draft.options] as QuizQuestion['options']
                  options[i] = e.target.value
                  set('options', options)
                }}
              />
            </div>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="label">Explanation shown in the answer key</span>
        <textarea className="field min-h-[3.5rem] resize-y" value={draft.explanation} onChange={(e) => set('explanation', e.target.value)} placeholder="One or two lines on why the answer is correct" />
      </label>
      {error && (
        <p role="alert" className="flex items-center gap-2 text-[0.88rem] text-live">
          <CircleAlert className="h-4 w-4" />
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="btn btn-primary btn-sm">
          <Check className="h-4 w-4" />
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

function ActiveSwitch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onToggle} className="flex items-center gap-2 text-[0.82rem] font-medium">
      <span className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-forest' : 'bg-rule-strong'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-alabaster shadow transition-transform ${on ? 'translate-x-[1.15rem]' : 'translate-x-0.5'}`} />
      </span>
      <span className={on ? 'text-forest' : 'text-ink-soft'}>{on ? 'Active' : 'Off'}</span>
    </button>
  )
}

export function QuestionManager() {
  const questions = useDemo((s) => s.quiz.questions)
  const isLive = useDemo((s) => s.quiz.isLive)
  const [editing, setEditing] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [addKey, setAddKey] = useState(0)
  const active = questions.filter((q) => q.active).length

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[1.7rem]">Question bank</h2>
          <p className="text-[0.9rem] text-ink-soft">
            <span className="mono text-ink">{active}</span> of <span className="mono text-ink">{questions.length}</span> questions are active and will be asked, in this order.
            {isLive && ' The quiz is live: edits apply to students who start after now.'}
          </p>
        </div>
        {!adding && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => (setAdding(true), setEditing(null))}>
            <Plus className="h-4 w-4" />
            Add Question
          </button>
        )}
      </div>

      {adding && (
        <section className="mt-5 rounded-md border-2 border-forest/40 bg-alabaster p-5 sm:p-6" aria-labelledby="new-q">
          <h3 id="new-q" className="mb-4 font-sans text-[1rem] font-semibold tracking-normal">
            New question
          </h3>
          <QuestionForm
            key={addKey}
            initial={blank()}
            submitLabel="Add to Question Bank"
            onCancel={() => setAdding(false)}
            onSave={(q) => {
              actions.upsertQuestion(q)
              toast('Question added', { detail: `Now question ${questions.length + 1} in the bank.` })
              setAdding(false)
              setAddKey((k) => k + 1)
            }}
          />
        </section>
      )}

      {questions.length === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-rule-strong p-10 text-center">
          <p className="font-semibold">The question bank is empty.</p>
          <p className="mt-1 text-[0.9rem] text-ink-soft">Add a question to run the quiz.</p>
        </div>
      ) : (
        <ol className="mt-5 grid gap-3">
          {questions.map((q, i) => (
            <li key={q.id} className={`rounded-md border bg-alabaster ${q.active ? 'border-rule-strong' : 'border-dashed border-rule-strong bg-paper'}`}>
              {editing === q.id ? (
                <div className="p-5 sm:p-6">
                  <p className="mb-4 font-semibold">Editing question {i + 1}</p>
                  <QuestionForm
                    initial={q}
                    submitLabel="Save Changes"
                    onCancel={() => setEditing(null)}
                    onSave={(next) => {
                      actions.upsertQuestion(next)
                      setEditing(null)
                      toast(`Question ${i + 1} saved`)
                    }}
                  />
                </div>
              ) : (
                <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr_auto] sm:gap-5">
                  <span className={`mono grid h-9 w-9 place-items-center rounded-sm text-[0.9rem] font-bold ${q.active ? 'bg-forest text-alabaster' : 'bg-parchment text-ink-soft'}`}>{i + 1}</span>
                  <div className={`min-w-0 ${q.active ? '' : 'opacity-60'}`}>
                    <p className="text-[0.78rem] font-medium text-ochre">{q.topic}</p>
                    <p className="mt-0.5 font-semibold leading-snug">{q.question}</p>
                    <ul className="mt-2.5 grid gap-x-5 gap-y-1 text-[0.88rem] sm:grid-cols-2">
                      {q.options.map((o, oi) => (
                        <li key={oi} className={`flex items-baseline gap-2 ${oi === q.answer ? 'font-semibold text-forest' : 'text-ink-soft'}`}>
                          <span className="mono text-[0.75rem]">{letters[oi]}</span>
                          {o}
                          {oi === q.answer && <Check className="h-3.5 w-3.5 shrink-0 self-center" aria-label="correct answer" />}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-row items-center gap-2 sm:flex-col sm:items-end">
                    <ActiveSwitch
                      on={q.active}
                      label={`Question ${i + 1} active`}
                      onToggle={() => {
                        actions.toggleQuestion(q.id)
                        toast(q.active ? `Question ${i + 1} switched off` : `Question ${i + 1} is active`)
                      }}
                    />
                    {confirmDelete === q.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="btn btn-live btn-sm"
                          onClick={() => {
                            actions.deleteQuestion(q.id)
                            setConfirmDelete(null)
                            toast(`Question ${i + 1} deleted`)
                          }}
                        >
                          Delete
                        </button>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmDelete(null)}>
                          Keep
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => (setEditing(q.id), setAdding(false), setConfirmDelete(null))} aria-label={`Edit question ${i + 1}`}>
                          <Pencil className="h-4 w-4" />
                          Edit
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm text-ink-soft hover:text-live" onClick={() => setConfirmDelete(q.id)} aria-label={`Delete question ${i + 1}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
