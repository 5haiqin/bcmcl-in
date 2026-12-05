import { adminAccount, library } from '../data/libraryConfig'
import { formatDate, ordinal } from '../lib/format'
import { CrestSeal } from './Crest'

interface CertificateProps {
  name: string
  memberId: string
  rank: number
  quizTitle: string
  date: number
  score: number
  total: number
  accuracy: number
  specimen?: boolean
}

/** Alpana-inspired corner ornament, drawn once and rotated into each corner. */
function Corner({ transform }: { transform: string }) {
  return (
    <g transform={transform} fill="none" stroke="#A85324" strokeWidth="1.3">
      <path d="M8 8h70M8 8v70" strokeWidth="2" />
      <path d="M16 16h48M16 16v48" />
      <path d="M16 16c18 2 30 14 32 32" />
      <path d="M16 16c10 18 10 30 0 44M16 16c18-10 30-10 44 0" opacity=".6" />
      <circle cx="30" cy="30" r="5" fill="#A85324" fillOpacity=".18" />
      <circle cx="30" cy="30" r="2" fill="#A85324" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={52 + i * 7} cy="16" r="1.4" fill="#A85324" stroke="none" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={`v${i}`} cx="16" cy={52 + i * 7} r="1.4" fill="#A85324" stroke="none" />
      ))}
      <path d="M40 40c6-10 16-12 24-8-6 2-10 6-12 12-4-4-8-5-12-4Z" fill="#1B4332" fillOpacity=".12" stroke="#1B4332" strokeOpacity=".5" strokeWidth=".9" />
    </g>
  )
}

export function Certificate({ name, memberId, rank, quizTitle, date, score, total, accuracy, specimen }: CertificateProps) {
  return (
    <div className="print-area relative mx-auto w-full max-w-[60rem] overflow-hidden bg-[#FFFCF5] text-ink shadow-[0_30px_60px_-30px_rgba(24,26,24,.45)]" style={{ aspectRatio: '297 / 210', containerType: 'inline-size' }} aria-label={`Certificate of Merit for ${name}`}>
      <svg viewBox="0 0 1188 840" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <rect x="14" y="14" width="1160" height="812" fill="none" stroke="#1B4332" strokeWidth="5" />
        <rect x="26" y="26" width="1136" height="788" fill="none" stroke="#1B4332" strokeWidth="1.2" />
        <rect x="36" y="36" width="1116" height="768" fill="none" stroke="#A85324" strokeWidth=".8" strokeDasharray="2 5" />
        <Corner transform="translate(30 30)" />
        <Corner transform="translate(1158 30) scale(-1 1)" />
        <Corner transform="translate(30 810) scale(1 -1)" />
        <Corner transform="translate(1158 810) scale(-1 -1)" />
        {/* top & bottom centre flourishes */}
        <g fill="none" stroke="#A85324" strokeWidth="1.1">
          <path d="M520 44c30 14 118 14 148 0M560 50c12 6 56 6 68 0" />
          <path d="M520 796c30-14 118-14 148 0" />
        </g>
      </svg>

      <div className="absolute inset-[7%] flex flex-col items-center text-center">
        <p className="text-[1.4cqw] font-semibold tracking-[0.18em] text-forest">{library.name.toUpperCase()}</p>
        <p className="mt-[0.4%] text-[1.15cqw] text-ink-soft">{library.address.full}</p>
        <p className="mt-[2.5%] font-display text-[2.1cqw] italic text-ochre">BCMCL Weekly Competitive Quiz</p>
        <h2 className="mt-[0.5%] font-display text-[6cqw] font-[400] leading-none tracking-[-0.02em]" style={{ fontVariationSettings: '"opsz" 144' }}>
          Certificate of Merit
        </h2>
        <p className="mt-[3%] text-[1.6cqw] text-ink-soft">This is to certify that</p>
        <p className="mt-[1%] border-b border-ochre/60 px-[4%] pb-[0.6%] font-display text-[4.2cqw] italic leading-tight text-forest">{name}</p>
        <p className="mono mt-[0.8%] text-[1.15cqw] text-ink-soft">Member ID {memberId}</p>
        <p className="mt-[2.2%] max-w-[80%] text-[1.7cqw] leading-relaxed">
          secured the <span className="font-semibold">{ordinal(rank)} rank</span> in “{quizTitle}” held on {formatDate(date, { day: 'numeric', month: 'long', year: 'numeric' })}, scoring{' '}
          <span className="mono font-semibold">
            {score}/{total}
          </span>{' '}
          with <span className="mono font-semibold">{accuracy.toFixed(1)}%</span> accuracy.
        </p>

        <div className="mt-auto grid w-full grid-cols-3 items-end">
          <div className="text-left">
            <p className="font-display text-[2cqw] italic leading-none">{adminAccount.name}</p>
            <div className="mt-[6%] w-[80%] border-t border-ink/60" />
            <p className="mt-1 text-[1.1cqw] text-ink-soft">Quiz Master &amp; Academic Mentor</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="relative">
              <CrestSeal tone="ochre" className="h-[12.5cqw] w-[12.5cqw]" />
              <span className="mono absolute -right-[12%] -top-[6%] grid h-[38%] w-[38%] place-items-center rounded-full bg-forest text-[1.6cqw] font-bold text-alabaster shadow">{ordinal(rank)}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="font-display text-[2cqw] italic leading-none">P. S. Banerjee</p>
            <div className="ml-auto mt-[6%] w-[80%] border-t border-ink/60" />
            <p className="mt-1 text-[1.1cqw] text-ink-soft">Secretary, Governing Committee</p>
          </div>
        </div>
      </div>

      {specimen && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="-rotate-[18deg] rounded-sm border-4 border-live/30 px-6 py-2 font-sans text-[7cqw] font-extrabold tracking-[0.2em] text-live/25">SPECIMEN</span>
        </div>
      )}
    </div>
  )
}
