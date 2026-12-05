import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
  /** 'center' for dialogs, 'right' for a side drawer. */
  variant?: 'center' | 'right'
  width?: string
}

/** Accessible dialog / drawer: Esc closes, focus moves in and returns, page scroll locks. */
export function Modal({ open, onClose, title, subtitle, children, footer, variant = 'center', width = 'max-w-2xl' }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const t = window.setTimeout(() => panelRef.current?.focus(), 20)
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
  }, [open, onClose])

  if (!open) return null

  const isDrawer = variant === 'right'
  return createPortal(
    <div className="fixed inset-0 z-[80] print-hide">
      <div className="absolute inset-0 bg-ink/45 backdrop-blur-[1px]" style={{ animation: 'fade-in 160ms ease both' }} onClick={onClose} aria-hidden="true" />
      <div
        className={isDrawer ? 'absolute inset-y-0 right-0 flex w-full max-w-xl' : 'absolute inset-0 grid place-items-center overflow-y-auto p-4 sm:p-8'}
        onClick={isDrawer ? undefined : (e) => e.target === e.currentTarget && onClose()}
      >
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          className={
            isDrawer
              ? 'flex h-full w-full flex-col border-l border-rule bg-alabaster shadow-[-24px_0_60px_-30px_rgba(24,26,24,.45)] outline-none'
              : `flex max-h-[calc(100dvh-2rem)] w-full ${width} flex-col rounded-md border border-rule bg-alabaster shadow-[0_30px_80px_-30px_rgba(24,26,24,.55)] outline-none`
          }
          style={{ animation: isDrawer ? 'slide-in-right 260ms cubic-bezier(.2,.7,.2,1) both' : 'toast-in 200ms ease both' }}
        >
          <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-[1.45rem] leading-tight">{title}</h2>
              {subtitle && <div className="mt-1 text-sm text-ink-soft">{subtitle}</div>}
            </div>
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm -mr-2 shrink-0" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          {footer && <div className="border-t border-rule bg-paper/60 px-5 py-4 sm:px-6">{footer}</div>}
        </div>
      </div>
    </div>,
    document.body,
  )
}
