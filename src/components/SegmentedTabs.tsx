import type { ReactNode } from 'react'
import { LayoutGroup, motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

export interface SegmentItem<T extends string> {
  id: T
  label: string
  /** Shorter label for phones. */
  short?: string
  icon?: LucideIcon
  badge?: ReactNode
}

interface SegmentedTabsProps<T extends string> {
  /** Unique per page, so the sliding indicator never jumps between two tab rows. */
  id: string
  label: string
  items: SegmentItem<T>[]
  value: T
  onChange: (id: T) => void
  tone?: 'light' | 'dark'
  /** Stretch the segments to fill the row (mobile portals). */
  fill?: boolean
  /** Hide segment icons below the sm breakpoint, so long rows fit a phone. */
  textOnlyOnPhone?: boolean
  className?: string
}

/** A pill-shaped tab row whose active marker slides between segments. Scrolls sideways when it does not fit. */
export function SegmentedTabs<T extends string>({ id, label, items, value, onChange, tone = 'light', fill = false, textOnlyOnPhone = false, className = '' }: SegmentedTabsProps<T>) {
  const dark = tone === 'dark'
  return (
    <LayoutGroup id={id}>
      <div role="tablist" aria-label={label} className={`scrollbar-none flex max-w-full gap-1 overflow-x-auto rounded-full p-1 ${dark ? 'bg-white/[0.07]' : 'border border-line bg-card shadow-[var(--shadow-card)]'} ${fill ? 'w-full' : 'w-fit'} ${className}`}>
        {items.map(({ id: itemId, label: text, short, icon: Icon, badge }) => {
          const on = value === itemId
          return (
            <motion.button
              key={itemId}
              type="button"
              role="tab"
              aria-selected={on}
              whileTap={{ scale: 0.98 }}
              onClick={() => onChange(itemId)}
              className={`relative flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-[0.86rem] font-semibold transition-colors sm:px-4 ${fill ? 'flex-1' : ''} ${
                on ? (dark ? 'text-night' : 'text-white') : dark ? 'text-white/65 hover:text-white' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {on && <motion.span layoutId="segment-indicator" className={`absolute inset-0 rounded-full ${dark ? 'bg-white' : 'bg-brand'}`} transition={{ type: 'spring', stiffness: 480, damping: 38 }} />}
              {Icon && <Icon className={`relative h-4 w-4 ${textOnlyOnPhone ? 'hidden sm:block' : ''}`} aria-hidden="true" />}
              {short ? (
                <>
                  <span className="relative whitespace-nowrap sm:hidden">{short}</span>
                  <span className="relative hidden whitespace-nowrap sm:inline">{text}</span>
                </>
              ) : (
                <span className="relative whitespace-nowrap">{text}</span>
              )}
              {badge && <span className="relative">{badge}</span>}
            </motion.button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
