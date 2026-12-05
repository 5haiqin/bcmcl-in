import { useEffect, useSyncExternalStore } from 'react'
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
    <div className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2 print-hide" aria-live="polite">
      {list.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-md border border-rule bg-alabaster px-4 py-3 shadow-[0_18px_40px_-20px_rgba(24,26,24,.5)]"
          style={{ animation: 'toast-in 220ms ease both' }}
        >
          {t.tone === 'sync' ? <Radio className="mt-0.5 h-4 w-4 shrink-0 text-ochre" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-available" />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug text-ink">{t.message}</p>
            {t.detail && <p className="mt-0.5 text-xs text-ink-soft">{t.detail}</p>}
          </div>
          <button type="button" onClick={() => dismiss(t.id)} className="-mr-1 rounded p-0.5 text-ink-soft hover:text-ink" aria-label="Dismiss notification">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
