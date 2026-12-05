import { initials } from '../lib/format'
import { SmartImage } from './SmartImage'

/**
 * An engraved monogram plate used in place of a portrait until the committee
 * supplies real photographs (set `photo` in libraryConfig.ts).
 */
export function PortraitPlate({ name, photo, className = '', tone = 'parchment' }: { name: string; photo?: string; className?: string; tone?: 'parchment' | 'forest' }) {
  if (photo) return <SmartImage src={photo} alt={`Portrait of ${name}`} className={className} fallbackLabel={name} />
  const dark = tone === 'forest'
  return (
    <div role="img" aria-label={`Monogram of ${name}`} className={`relative grid place-items-center overflow-hidden ${dark ? 'bg-forest' : 'bg-parchment'} ${className}`}>
      <svg viewBox="0 0 200 240" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
        <rect x="8" y="8" width="184" height="224" fill="none" stroke={dark ? '#FFFDF9' : '#1B4332'} strokeOpacity={dark ? 0.35 : 0.45} />
        <rect x="14" y="14" width="172" height="212" fill="none" stroke={dark ? '#FFFDF9' : '#1B4332'} strokeOpacity={dark ? 0.18 : 0.2} />
        <path d="M60 200V110a40 40 0 0 1 80 0v90" fill="none" stroke={dark ? '#FFFDF9' : '#1B4332'} strokeOpacity={dark ? 0.16 : 0.12} strokeWidth="1" />
      </svg>
      <span className={`relative font-display text-[2.6rem] italic font-[380] tracking-tight ${dark ? 'text-alabaster' : 'text-forest'}`} style={{ fontVariationSettings: '"opsz" 144' }}>
        {initials(name)}
      </span>
    </div>
  )
}
