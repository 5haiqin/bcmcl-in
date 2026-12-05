import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { LayoutGroup, motion } from 'framer-motion'
import { ArrowLeft, Armchair, Briefcase, GraduationCap, House, MapPin, MessageCircle, Navigation, Phone, Radio, ShieldCheck } from 'lucide-react'
import { library } from '../data/libraryConfig'
import { useDemo } from '../store/demoStore'
import { Wordmark } from './Crest'
import { QuickSignUpButton, QuickSignUpSheet } from './QuickSignUp'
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
  const { hash, key } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    let frames = 0
    let raf = 0
    const tryScroll = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else if (frames++ < 40) raf = requestAnimationFrame(tryScroll)
    }
    raf = requestAnimationFrame(tryScroll)
    return () => cancelAnimationFrame(raf)
  }, [hash, key])
  return null
}

/** On the home page, which of the given sections is under the top bar. */
function useSectionSpy(ids: string[], enabled: boolean): string | null {
  const [active, setActive] = useState<string | null>(null)
  const idKey = ids.join(',')
  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }
    const onScroll = () => {
      let current: string | null = null
      for (const id of idKey.split(',')) {
        const r = document.getElementById(id)?.getBoundingClientRect()
        if (r && r.top <= 160 && r.bottom > 160) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [enabled, idKey])
  return active
}

type NavId = 'home' | 'shifts' | 'quiz' | 'hub' | 'admission' | 'admin' | 'student'

function useActiveNav(): NavId {
  const { pathname } = useLocation()
  const spy = useSectionSpy(['shifts', 'hub'], pathname === '/')
  if (pathname === '/admission') return 'admission'
  if (pathname === '/admin') return 'admin'
  if (pathname === '/student') return 'student'
  if (spy === 'shifts') return 'shifts'
  if (spy === 'hub') return 'hub'
  return 'home'
}

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

const desktopLinks: { id: NavId; label: string; to: string }[] = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'shifts', label: 'Shifts & Fees', to: '/#shifts' },
  { id: 'hub', label: 'Affairs & Jobs', to: '/?hub=affairs#hub' },
  { id: 'admission', label: 'Admission', to: '/admission' },
]

export function SiteHeader() {
  const active = useActiveNav()
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night/95 text-white backdrop-blur-md print-hide">
      <div className="shell flex h-14 items-center justify-between gap-3 lg:h-16">
        <Link to="/" className="shrink-0 rounded-md" aria-label="BCMCL home">
          <Wordmark dark />
        </Link>

        <LayoutGroup id="desktop-nav">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {desktopLinks.map((l) => {
                const on = active === l.id
                return (
                  <li key={l.id}>
                    <Link to={l.to} aria-current={on ? 'page' : undefined} className={`relative block whitespace-nowrap rounded-full px-2.5 py-2 text-[0.86rem] font-medium transition-colors xl:px-3.5 xl:text-[0.9rem] ${on ? 'text-white' : 'text-white/65 hover:text-white'}`}>
                      {on && <motion.span layoutId="desktop-nav-pill" className="absolute inset-0 rounded-full bg-white/10" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                      <span className="relative">{l.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </LayoutGroup>

        <div className="flex items-center gap-2">
          <QuickSignUpButton />
          <Link to="/student" className="btn btn-on-dark btn-sm btn-pill hidden lg:inline-flex">
            <GraduationCap className="hidden h-4 w-4 xl:block" />
            Student Portal
          </Link>
          <Link to="/admin" className="btn btn-white btn-sm btn-pill hidden lg:inline-flex">
            <ShieldCheck className="hidden h-4 w-4 xl:block" />
            Admin Panel
          </Link>
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------------ */
/* Mobile bottom navigation                                            */
/* ------------------------------------------------------------------ */

export function BottomNav() {
  const active = useActiveNav()
  const quizLive = useDemo((s) => s.quiz.isLive)
  const items: { id: NavId; match: NavId[]; label: string; to: string; icon: typeof House }[] = [
    { id: 'home', match: ['home'], label: 'Home', to: '/', icon: House },
    { id: 'shifts', match: ['shifts', 'admission'], label: 'Shifts', to: '/#shifts', icon: Armchair },
    { id: 'quiz', match: ['student'], label: 'Quiz', to: '/student?tab=quiz', icon: Radio },
    { id: 'hub', match: ['hub'], label: 'Jobs', to: '/?hub=jobs#hub', icon: Briefcase },
    { id: 'admin', match: ['admin'], label: 'Admin', to: '/admin', icon: ShieldCheck },
  ]
  return (
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-[60] border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgb(10_22_18/0.06)] backdrop-blur-md lg:hidden print-hide">
      <LayoutGroup id="bottom-nav">
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          {items.map(({ id, match, label, to, icon: Icon }) => {
            const on = match.includes(active)
            return (
              <li key={id} className="relative">
                <Link to={to} aria-current={on ? 'page' : undefined} className="flex h-full flex-col items-center justify-center gap-0.5">
                  <motion.span whileTap={{ scale: 0.9 }} className="relative grid h-8 w-14 place-items-center">
                    {on && <motion.span layoutId="bottom-nav-pill" className="absolute inset-0 rounded-full bg-brand-tint" transition={{ type: 'spring', stiffness: 520, damping: 38 }} />}
                    <Icon className={`relative h-[1.2rem] w-[1.2rem] ${on ? 'text-brand' : 'text-ink-soft'}`} strokeWidth={on ? 2.4 : 2} aria-hidden="true" />
                    {id === 'quiz' && quizLive && <span className="live-dot absolute right-2.5 top-1" aria-label="Quiz is live" />}
                  </motion.span>
                  <span className={`text-[0.68rem] font-semibold ${on ? 'text-brand' : 'text-ink-soft'}`}>{label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </LayoutGroup>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

export function SiteFooter() {
  const views = [
    { to: '/', label: 'Home', note: 'Shifts, quiz, affairs and jobs' },
    { to: '/admission', label: 'Admission', note: 'Pick a shift, get a slip' },
    { to: '/student', label: 'Student Portal', note: 'Pass, focus timer, live quiz' },
    { to: '/admin', label: 'Admin Panel', note: 'Quiz switch, publisher, enquiries' },
  ]
  return (
    <footer id="visit" className="bg-night text-white print-hide">
      <div className="shell grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:py-16">
        <div>
          <h2 className="text-[1.7rem] sm:text-[2rem]">Find us in Burnpur</h2>
          <address className="mt-4 flex items-start gap-2.5 not-italic text-white/75">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-glow" aria-hidden="true" />
            <span>
              {library.address.full}
              <span className="mt-1 block text-[0.88rem] text-white/50">{library.address.landmark}</span>
            </span>
          </address>
          <div className="mt-6 grid gap-2 sm:flex sm:flex-wrap">
            <motion.a whileTap={{ scale: 0.98 }} href={directionsLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <Navigation className="h-4 w-4" />
              Maps Directions
            </motion.a>
            <motion.a whileTap={{ scale: 0.98 }} href={whatsappLink(`Hello BCMCL, I would like to know about seat availability. — sent from bcmcl.in`)} target="_blank" rel="noopener noreferrer" className="btn btn-on-dark">
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </motion.a>
            <a href={`tel:${library.phoneTel}`} className="btn btn-on-dark">
              <Phone className="h-4 w-4" />
              <span className="mono">{library.phoneDisplay}</span>
            </a>
          </div>
          <p className="mt-6 text-[0.88rem] text-white/50">
            {library.timings.headline}. {library.timings.desk}.
          </p>
        </div>

        <nav aria-label="All views">
          <p className="text-[0.85rem] font-semibold text-white/50">Every view of this site</p>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {views.map((v) => (
              <li key={v.to}>
                <Link to={v.to} className="block h-full rounded-xl border border-white/10 bg-night-card p-3.5 transition-colors hover:border-white/25">
                  <span className="block font-semibold">{v.label}</span>
                  <span className="mt-0.5 block text-[0.78rem] leading-snug text-white/55">{v.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="shell flex flex-col gap-1 py-5 text-[0.78rem] text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {library.name}</p>
          <p>Demo build. Data stays in this browser.</p>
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
    <div className="flex min-h-dvh flex-col pb-nav">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-ink">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <BottomNav />
      <QuickSignUpSheet />
      <Toaster />
    </div>
  )
}

/** The dark bar on top of the Student and Admin views. */
export function PortalBar({ title, right, below }: { title: string; right?: ReactNode; below?: ReactNode }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night/95 text-white backdrop-blur-md print-hide">
      <div className="shell flex h-14 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="btn btn-on-dark btn-sm btn-pill shrink-0 px-3">
            <ArrowLeft className="h-4 w-4" />
            Main Site
          </Link>
          <span className="hidden truncate font-display text-[1.05rem] font-semibold tracking-[-0.02em] md:block">{title}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">{right}</div>
      </div>
      {below && <div className="shell pb-3 md:hidden">{below}</div>}
    </header>
  )
}

export function PortalLayout({ children, bar }: { children: ReactNode; bar: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col pb-nav">
      {bar}
      <main id="main" className="flex-1">
        {children}
      </main>
      <BottomNav />
      <QuickSignUpSheet />
      <Toaster />
    </div>
  )
}
