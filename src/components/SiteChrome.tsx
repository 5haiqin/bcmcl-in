import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ExternalLink, GraduationCap, KeyRound, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { library } from '../data/libraryConfig'
import { useDemo } from '../store/demoStore'
import { closingLabel, daysUntil } from '../lib/format'
import { CrestMark, CrestSeal, Wordmark } from './Crest'
import { Toaster } from './Toaster'

export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${library.geo.lat},${library.geo.lng}`
export const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${library.geo.lat},${library.geo.lng}`

export function whatsappLink(text: string): string {
  const base = library.whatsappNumber ? `https://wa.me/${library.whatsappNumber}` : 'https://wa.me/'
  return `${base}?text=${encodeURIComponent(text)}`
}

/* ------------------------------------------------------------------ */
/* Scroll handling for /#hash links and route changes                  */
/* ------------------------------------------------------------------ */

export function ScrollManager() {
  const { pathname, hash, search } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    let frames = 0
    let raf = 0
    const tryScroll = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else if (frames++ < 40) {
        raf = requestAnimationFrame(tryScroll)
      }
    }
    raf = requestAnimationFrame(tryScroll)
    return () => cancelAnimationFrame(raf)
  }, [pathname, hash, search])
  return null
}

/* ------------------------------------------------------------------ */
/* Vacancy ticker                                                      */
/* ------------------------------------------------------------------ */

export function VacancyTicker() {
  const jobs = useDemo((s) => s.jobs)
  const open = jobs.filter((j) => daysUntil(j.lastDate) >= 0)
  if (!open.length) return null
  const items = [...open, ...open]
  return (
    <div className="group relative border-b border-forest-deep bg-forest text-alabaster print-hide">
      <div className="shell flex items-stretch gap-0">
        <Link
          to="/#openings"
          className="relative z-10 flex shrink-0 items-center gap-2 border-r border-alabaster/20 bg-forest py-2 pr-3 text-[0.78rem] font-semibold sm:pr-4"
        >
          <span className="live-dot !bg-[#E3A06A]" aria-hidden="true" />
          Openings
        </Link>
        <div className="relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_3%,#000_94%,transparent)]">
          <ul className="flex w-max animate-ticker items-center group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:animate-none">
            {items.map((j, i) => (
              <li key={`${j.id}-${i}`} aria-hidden={i >= open.length ? true : undefined}>
                <Link
                  to="/#openings"
                  tabIndex={i >= open.length ? -1 : undefined}
                  className="flex items-center gap-2 whitespace-nowrap px-5 py-2 text-[0.8rem] text-alabaster/90 hover:text-white"
                >
                  <span className="mono text-[0.72rem] text-[#E3A06A]">{j.body}</span>
                  <span className="font-medium">{j.title}</span>
                  <span className="text-alabaster/60">— {j.vacancies.toLocaleString('en-IN')} posts, {closingLabel(j.lastDate).toLowerCase()}</span>
                  <span className="pl-3 text-alabaster/30" aria-hidden="true">
                    ◆
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

const navItems = [
  { to: '/', label: 'Home', match: (p: string, h: string) => p === '/' && (h === '' || h === '#top') },
  { to: '/#seats', label: 'Seats & Facilities', match: (p: string, h: string) => p === '/' && (h === '#seats' || h === '#facilities') },
  { to: '/#updates', label: 'Current Affairs & Jobs', match: (p: string, h: string) => p === '/' && (h === '#updates' || h === '#openings') },
  { to: '/admission', label: 'Admission & Fees', match: (p: string) => p === '/admission' },
]

export function SiteHeader() {
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [open])

  return (
    <header className="sticky top-0 z-50 border-b border-rule bg-paper/92 backdrop-blur-md print-hide">
      <div className="shell flex h-[4.25rem] items-center justify-between gap-4">
        <Link to="/" className="shrink-0" aria-label={`${library.name} — home`}>
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = item.match(pathname, hash)
            return (
              <Link
                key={item.label}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative rounded-sm px-3 py-2 text-[0.9rem] font-medium transition-colors ${active ? 'text-forest' : 'text-ink-soft hover:text-ink'}`}
              >
                {item.label}
                {active && <span className="absolute inset-x-3 -bottom-[1px] h-[2px] bg-forest" aria-hidden="true" />}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/student" className="btn btn-secondary btn-sm">
            <GraduationCap className="h-4 w-4 text-forest" />
            Student Portal
          </Link>
          <Link to="/admin" className="btn btn-primary btn-sm">
            <ShieldCheck className="h-4 w-4" />
            Admin Panel
          </Link>
        </div>

        <button type="button" className="btn btn-secondary btn-sm lg:hidden" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-drawer">
          <Menu className="h-5 w-5" />
          <span>Menu</span>
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" id="mobile-drawer">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-hidden="true" style={{ animation: 'fade-in 160ms ease both' }} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="absolute inset-y-0 right-0 flex w-[min(22rem,88vw)] flex-col border-l border-rule bg-paper"
            style={{ animation: 'slide-in-right 240ms cubic-bezier(.2,.7,.2,1) both' }}
          >
            <div className="flex h-[4.25rem] items-center justify-between border-b border-rule px-5">
              <Wordmark compact />
              <button type="button" className="btn btn-ghost btn-sm -mr-2" onClick={() => setOpen(false)} aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex flex-col px-3 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={`rounded-sm px-3 py-3 font-display text-[1.35rem] ${item.match(pathname, hash) ? 'text-forest' : 'text-ink'}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-2 border-t border-rule p-5">
              <Link to="/student" className="btn btn-secondary w-full" onClick={() => setOpen(false)}>
                <GraduationCap className="h-4 w-4 text-forest" />
                Student Portal
              </Link>
              <Link to="/admin" className="btn btn-primary w-full" onClick={() => setOpen(false)}>
                <ShieldCheck className="h-4 w-4" />
                Admin Panel
              </Link>
              <a href="/admin" target="_blank" rel="noopener" className="btn btn-ghost btn-sm w-full text-ink-soft">
                <ExternalLink className="h-4 w-4" />
                Open Admin in a new tab
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export function SiteFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="mt-auto border-t border-rule bg-parchment print-hide">
      <div className="shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.9fr_1.15fr] lg:gap-12">
        <div>
          <div className="flex items-center gap-4">
            <CrestSeal className="h-24 w-24 shrink-0" />
            <div>
              <p className="font-display text-[1.35rem] leading-tight">{library.name}</p>
              <p className="mt-1 text-sm text-ink-soft">{library.descriptor}.</p>
            </div>
          </div>
          <address className="mt-6 not-italic text-[0.95rem] leading-relaxed text-ink-soft">
            {library.address.street}
            <br />
            {library.address.locality}, {library.address.state} – <span className="mono text-[0.88rem] text-ink">{library.address.pin}</span>
          </address>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Visit</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem] text-ink-soft">
            <li>{library.timings.headline}</li>
            <li>{library.timings.desk}</li>
            <li>
              <a className="link" href={`tel:${library.phoneTel}`}>
                {library.phoneDisplay}
              </a>
            </li>
            <li>
              <a className="link" href={`mailto:${library.email}`}>
                {library.email}
              </a>
            </li>
            <li>
              <a className="link" href={mapsLink} target="_blank" rel="noopener noreferrer">
                Open in Google Maps
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">On this site</h2>
          <ul className="mt-4 space-y-2.5 text-[0.95rem]">
            {[
              ['/#seats', 'Reading hall seat map'],
              ['/#facilities', 'Facilities'],
              ['/#quiz', 'Weekly live quiz'],
              ['/#updates', 'Current affairs & jobs'],
              ['/#committee', 'Governing committee'],
              ['/#selections', 'Wall of selections'],
              ['/#visit', 'Location & timings'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="text-ink-soft hover:text-forest">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-md border border-rule-strong bg-alabaster p-5">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-ink">Portals &amp; Demo Access</h2>
          <p className="mt-1 text-[0.82rem] leading-snug text-ink-soft">Jump straight into any part of the system.</p>
          <div className="mt-4 grid gap-2">
            <Link to="/" className="btn btn-secondary btn-sm justify-start">
              Home
            </Link>
            <Link to="/admission" className="btn btn-secondary btn-sm justify-start">
              Admission &amp; Seat Booking
            </Link>
            <Link to="/student" className="btn btn-secondary btn-sm justify-start">
              <GraduationCap className="h-4 w-4 text-forest" />
              Student Portal
            </Link>
            <div className="flex gap-2">
              <Link to="/admin" className="btn btn-primary btn-sm flex-1 justify-start">
                <ShieldCheck className="h-4 w-4" />
                Admin / Quiz Master Panel
              </Link>
              <a href="/admin" target="_blank" rel="noopener" className="btn btn-secondary btn-sm !px-2.5" aria-label="Open Admin Panel in a new tab" title="Open Admin Panel in a new tab">
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-rule">
        <div className="shell flex flex-col gap-2 py-5 text-[0.8rem] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {library.name}, Burnpur. A reading room, not a lending library.
          </p>
          <p>Names, notices and figures shown here are demonstration data.</p>
        </div>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------------------ */
/* Layouts                                                             */
/* ------------------------------------------------------------------ */

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-[100] rounded bg-ink px-3 py-2 text-alabaster focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <VacancyTicker />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <Toaster />
    </div>
  )
}

interface PortalBarProps {
  portal: 'student' | 'admin'
  userLabel?: string
  onSignOut?: () => void
}

export function PortalBar({ portal, userLabel, onSignOut }: PortalBarProps) {
  const isStudent = portal === 'student'
  return (
    <div className="sticky top-0 z-50 border-b border-rule bg-paper/94 backdrop-blur-md print-hide">
      <div className="shell flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <Link to="/" className="btn btn-ghost btn-sm -ml-2 shrink-0 text-ink-soft hover:text-ink">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Main Website</span>
            <span className="sm:hidden">Website</span>
          </Link>
          <span className="hidden h-6 w-px bg-rule sm:block" aria-hidden="true" />
          <span className="flex min-w-0 items-center gap-2">
            <CrestMark className="h-7 w-7 shrink-0" />
            <span className="truncate font-display text-[1.12rem]">{isStudent ? 'Student Portal' : 'Admin · Quiz Master'}</span>
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {userLabel && <span className="hidden text-sm text-ink-soft md:inline">{userLabel}</span>}
          <a
            href={isStudent ? '/admin' : '/student'}
            target="_blank"
            rel="noopener"
            className="btn btn-secondary btn-sm"
            title={isStudent ? 'Open the Admin Panel in a new tab' : 'Open the Student Portal in a new tab'}
          >
            {isStudent ? <ShieldCheck className="h-4 w-4 text-forest" /> : <GraduationCap className="h-4 w-4 text-forest" />}
            <span className="hidden sm:inline">{isStudent ? 'Open Admin Panel' : 'Open Student Portal'}</span>
            <span className="sm:hidden">{isStudent ? 'Admin' : 'Student'}</span>
            <ExternalLink className="h-3.5 w-3.5 text-ink-soft" />
          </a>
          {onSignOut && (
            <button type="button" onClick={onSignOut} className="btn btn-ghost btn-sm text-ink-soft" title="Sign out">
              <LogOut className="h-4 w-4" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function PortalLayout({ children, bar }: { children: ReactNode; bar: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      {bar}
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <Toaster />
    </div>
  )
}

/** A login screen frame shared by the Student and Admin gates. */
export function GateFrame({ title, intro, children, aside }: { title: string; intro: string; children: ReactNode; aside: ReactNode }) {
  return (
    <div className="shell grid gap-10 py-12 md:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div className="max-w-xl">
        <span className="inline-flex items-center gap-2 text-sm text-ink-soft">
          <KeyRound className="h-4 w-4 text-ochre" />
          Members only
        </span>
        <h1 className="mt-3 text-[2.6rem] sm:text-[3.2rem]">{title}</h1>
        <p className="mt-4 text-[1.05rem] text-ink-soft">{intro}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div>{aside}</div>
    </div>
  )
}
