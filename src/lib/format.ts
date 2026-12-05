const inrFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** ₹1,100 — Indian digit grouping. */
export function inr(amount: number): string {
  return `₹${inrFormatter.format(amount)}`
}

export function num(n: number): string {
  return inrFormatter.format(n)
}

/** Parses yyyy-mm-dd as a local date. */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function formatDate(input: string | number | Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  const date = typeof input === 'string' ? parseISODate(input) : new Date(input)
  return date.toLocaleDateString('en-IN', opts)
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

/** Whole days from today until the given yyyy-mm-dd (negative if past). */
export function daysUntil(iso: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.round((parseISODate(iso).getTime() - today.getTime()) / 86_400_000)
}

export function closingLabel(iso: string): string {
  const d = daysUntil(iso)
  if (d < 0) return 'Closed'
  if (d === 0) return 'Closes today'
  if (d === 1) return 'Closes tomorrow'
  return `${d} days left`
}

export function relativeTime(ts: number): string {
  const diff = Date.now() - ts
  const min = Math.round(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr} hr ago`
  const days = Math.round(hr / 24)
  return days === 1 ? 'yesterday' : `${days} days ago`
}

/** 154 → "2m 34s" */
export function formatDuration(totalSec: number): string {
  const m = Math.floor(totalSec / 60)
  const s = Math.round(totalSec % 60)
  return m > 0 ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`
}

/** 1534 → "25:34" */
export function clock(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec))
  const h = Math.floor(safe / 3600)
  const m = Math.floor((safe % 3600) / 60)
  const s = safe % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export function initials(name: string): string {
  const parts = name
    .replace(/^(Sri|Smt\.|Dr\.|Prof\.|Md\.)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

export function pct(n: number, digits = 0): string {
  return `${n.toFixed(digits)}%`
}
