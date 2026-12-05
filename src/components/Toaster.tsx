import { useEffect, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Radio, CheckCircle2, X } from 'lucide-react'
import { onRemoteChange } from '../store/demoStore'

type Tone = 'sync' | 'success' | 'info'
interface Toast {
  id: number
  message: string
  detail?: string
  tone: Tone
}

let toasts: Toast[] = []
let counter = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function toast(message: string, opts: { detail?: string; tone?: Tone } = {}) {
  const t: Toast = { id: ++counter, message, detail: opts.detail, tone: opts.tone ?? 'success' }
  toasts = [...toasts.slice(-3), t]
  emit()
  window.setTimeout(() => dismiss(t.id), 5200)
}

function dismiss(id: number) {
  toasts = toasts.filter((t) => t.id !== id)
  emit()
}

const QUIET = /^(Bookmarks|Revision|Syllabus|Study session)/

/** Shows a toast in this tab whenever another tab changes the shared demo state. */
export function Toaster() {
  const list = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => toasts,
  )

  useEffect(
    () =>
      onRemoteChange((change) => {
        if (QUIET.test(change)) return
        toast(change, { tone: 'sync', detail: 'Live update from another tab' })
      }),
    [],
  )

  return (
    <div className="pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-3 right-3 z-[90] flex flex-col gap-2 sm:left-auto sm:right-4 sm:w-[24rem] lg:bottom-4 print-hide" aria-live="polite">
      <AnimatePresence initial={false}>
      {list.map((t) => (
        <motion.div
          key={t.id}
          layout
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-white/10 bg-night px-4 py-3 text-white shadow-[var(--shadow-lift)]"
        >
          {t.tone === 'sync' ? <Radio className="mt-0.5 h-4 w-4 shrink-0 text-amber" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-glow" />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug">{t.message}</p>
            {t.detail && <p className="mt-0.5 text-xs text-white/60">{t.detail}</p>}
          </div>
          <button type="button" onClick={() => dismiss(t.id)} className="-mr-1 rounded p-0.5 text-white/60 hover:text-white" aria-label="Dismiss notification">
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      ))}
      </AnimatePresence>
    </div>
  )
}
