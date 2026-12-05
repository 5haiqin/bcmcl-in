import { useId } from 'react'
import { library } from '../data/libraryConfig'

/**
 * The BCMCL emblem: a reading-room arch holding a diya above an open book.
 * `mark` is the compact version for navigation; `seal` wraps it in a ring
 * with the library's name for certificates, slips and the footer.
 */
export function CrestMark({ className = '', title = 'BCMCL emblem' }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={title}>
      <path d="M7 45V20.5C7 11.4 14.6 4 24 4s17 7.4 17 16.5V45Z" fill="#1B4332" />
      <path d="M11.5 45V21c0-6.9 5.6-12.5 12.5-12.5S36.5 14.1 36.5 21v24" fill="none" stroke="#FFFDF9" strokeOpacity=".35" strokeWidth=".9" />
      {/* flame */}
      <path d="M24 11.2c2.9 3.3 4.1 5.6 4.1 7.7a4.1 4.1 0 0 1-8.2 0c0-2.1 1.2-4.4 4.1-7.7Z" fill="#E3A06A" />
      <path d="M24 15.4c1.1 1.4 1.6 2.4 1.6 3.3a1.6 1.6 0 0 1-3.2 0c0-.9.5-1.9 1.6-3.3Z" fill="#FFFDF9" />
      {/* diya */}
      <path d="M16.4 24.2h15.2c-.6 3.6-3.8 5.8-7.6 5.8s-7-2.2-7.6-5.8Z" fill="#FFFDF9" />
      <path d="M31.6 24.2l2.2-1.3" stroke="#FFFDF9" strokeWidth="1.4" strokeLinecap="round" />
      {/* open book */}
      <path d="M11.8 41.2c4.2-2.3 8.3-2.3 12.2 0 3.9-2.3 8-2.3 12.2 0v-7.3c-4.2-2.3-8.3-2.3-12.2 0-3.9-2.3-8-2.3-12.2 0Z" fill="#FFFDF9" />
      <path d="M24 33.9v7.3" stroke="#1B4332" strokeWidth="1" />
      <path d="M14.5 36.2c2.4-.9 4.8-.9 7 .2M26.5 36.4c2.2-1.1 4.6-1.1 7-.2" stroke="#1B4332" strokeOpacity=".5" strokeWidth=".7" fill="none" />
    </svg>
  )
}

export function CrestSeal({ className = '', tone = 'forest' }: { className?: string; tone?: 'forest' | 'ochre' | 'ink' }) {
  const id = useId().replace(/:/g, '')
  const color = tone === 'ochre' ? '#A85324' : tone === 'ink' ? '#181A18' : '#1B4332'
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`${library.name} seal`}>
      <defs>
        <path id={`top-${id}`} d="M22 100a78 78 0 0 1 156 0" />
        <path id={`bottom-${id}`} d="M15 100a85 85 0 0 0 170 0" />
      </defs>
      <circle cx="100" cy="100" r="97" fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx="100" cy="100" r="93" fill="none" stroke={color} strokeWidth=".6" />
      <circle cx="100" cy="100" r="62" fill="none" stroke={color} strokeWidth=".8" />
      {Array.from({ length: 72 }).map((_, i) => {
        const a = (i / 72) * Math.PI * 2
        const r2 = i % 6 === 0 ? 89 : 91
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * 93}
            y1={100 + Math.sin(a) * 93}
            x2={100 + Math.cos(a) * r2}
            y2={100 + Math.sin(a) * r2}
            stroke={color}
            strokeWidth=".6"
          />
        )
      })}
      <text fill={color} fontSize="10.5" letterSpacing="2.2" fontWeight="650" textAnchor="middle" style={{ fontFamily: 'var(--font-sans)' }}>
        <textPath href={`#top-${id}`} startOffset="50%">
          BIDHAN CHANDRA MEMORIAL
        </textPath>
      </text>
      <text fill={color} fontSize="9" letterSpacing="1.7" fontWeight="600" textAnchor="middle" style={{ fontFamily: 'var(--font-sans)' }}>
        <textPath href={`#bottom-${id}`} startOffset="50%">
          {`COMPETITION LIBRARY · EST. ${library.established}`}
        </textPath>
      </text>
      <circle cx="30" cy="100" r="1.6" fill={color} />
      <circle cx="170" cy="100" r="1.6" fill={color} />
      <g transform="translate(70 66) scale(1.25)">
        <CrestPaths />
      </g>
    </svg>
  )
}

function CrestPaths() {
  return (
    <>
      <path d="M7 45V20.5C7 11.4 14.6 4 24 4s17 7.4 17 16.5V45Z" fill="#1B4332" />
      <path d="M24 11.2c2.9 3.3 4.1 5.6 4.1 7.7a4.1 4.1 0 0 1-8.2 0c0-2.1 1.2-4.4 4.1-7.7Z" fill="#E3A06A" />
      <path d="M16.4 24.2h15.2c-.6 3.6-3.8 5.8-7.6 5.8s-7-2.2-7.6-5.8Z" fill="#FFFDF9" />
      <path d="M11.8 41.2c4.2-2.3 8.3-2.3 12.2 0 3.9-2.3 8-2.3 12.2 0v-7.3c-4.2-2.3-8.3-2.3-12.2 0-3.9-2.3-8-2.3-12.2 0Z" fill="#FFFDF9" />
      <path d="M24 33.9v7.3" stroke="#1B4332" strokeWidth="1" />
    </>
  )
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <CrestMark className="h-9 w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.32rem] font-[520] tracking-[-0.02em] text-ink">BCMCL</span>
        {!compact && (
          <span className="mt-1 hidden text-[0.68rem] font-medium leading-tight text-ink-soft sm:block">
            Bidhan Chandra Memorial
            <br />
            Competition Library
          </span>
        )}
      </span>
    </span>
  )
}
