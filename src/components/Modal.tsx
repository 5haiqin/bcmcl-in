import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** 'center' for dialogs, 'right' for a side drawer. Both become a bottom sheet on phones. */
  variant?: 'center' | 'right'
  width?: string
}

const PHONE = '(max-width: 639px)'
function useIsPhone() {
  return useSyncExternalStore(
    (l) => {
      const mq = window.matchMedia(PHONE)
      mq.addEventListener('change', l)
      return () => mq.removeEventListener('change', l)
    },
    () => window.matchMedia(PHONE).matches,
    () => false,
  )
}

const spring = { type: 'spring', stiffness: 420, damping: 38, mass: 0.9 } as const

/** Accessible dialog, drawer or bottom sheet: Esc closes, focus moves in and returns, page scroll locks. */
export function Modal(props: ModalProps) {
  return createPortal(<AnimatePresence>{props.open && <ModalPanel key="modal" {...props} />}</AnimatePresence>, document.body)
}

function ModalPanel({ onClose, title, subtitle, children, footer, variant = 'center', width = 'max-w-2xl' }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const phone = useIsPhone()
  const kind = phone ? 'sheet' : variant === 'right' ? 'drawer' : 'dialog'

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const t = window.setTimeout(() => panelRef.current?.focus(), 30)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [onClose])

  const motionProps =
    kind === 'sheet'
      ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: spring }
      : kind === 'drawer'
        ? { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: spring }
        : { initial: { opacity: 0, y: 16, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 12, scale: 0.98 }, transition: { duration: 0.18 } }

  const frame =
    kind === 'sheet' ? 'absolute inset-x-0 bottom-0 flex' : kind === 'drawer' ? 'absolute inset-y-0 right-0 flex w-full max-w-xl' : 'absolute inset-0 grid place-items-center overflow-y-auto p-6 sm:p-8'

  const panel =
    kind === 'sheet'
      ? 'flex max-h-[92dvh] w-full flex-col rounded-t-[1.5rem] bg-card shadow-[var(--shadow-sheet)] outline-none'
      : kind === 'drawer'
        ? 'flex h-full w-full flex-col border-l border-line bg-card shadow-[var(--shadow-lift)] outline-none'
        : `flex max-h-[calc(100dvh-3rem)] w-full ${width} flex-col rounded-[1.25rem] border border-line bg-card shadow-[var(--shadow-lift)] outline-none`

  return (
    <div className="fixed inset-0 z-[80] print-hide">
      <motion.div
        className="absolute inset-0 bg-night/55 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={frame} onClick={kind === 'dialog' ? (e) => e.target === e.currentTarget && onClose() : undefined}>
        <motion.div ref={panelRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className={panel} {...motionProps}>
          {kind === 'sheet' && <span className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />}
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-3 sm:px-6 sm:pt-5">
            <div className="min-w-0">
              <h2 className="text-[1.3rem] leading-tight sm:text-[1.45rem]">{title}</h2>
              {subtitle && <div className="mt-1 text-sm text-ink-soft">{subtitle}</div>}
            </div>
            <button type="button" onClick={onClose} className="-mr-2 grid h-10 w-10 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-mist hover:text-ink" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
          {footer && <div className="border-t border-line bg-canvas px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">{footer}</div>}
        </motion.div>
      </div>
    </div>
  )
}
