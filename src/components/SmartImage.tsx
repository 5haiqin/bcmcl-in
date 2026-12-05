import { useState } from 'react'

interface SmartImageProps {
  src?: string
  alt: string
  className?: string
  /** Text shown on the architectural fallback plate if the photo cannot load. */
  fallbackLabel?: string
  loading?: 'lazy' | 'eager'
}

/**
 * An <img> that can never show a broken-image icon. If the source is missing
 * or fails to load, it renders an engraved arch-and-grid plate instead.
 */
export function SmartImage({ src, alt, className = '', fallbackLabel, loading = 'lazy' }: SmartImageProps) {
  const [failed, setFailed] = useState(!src)
  if (failed) return <ArchPlate label={fallbackLabel ?? alt} className={className} />
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={`bg-parchment object-cover ${className}`}
    />
  )
}

export function ArchPlate({ label, className = '' }: { label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={`relative overflow-hidden bg-parchment ${className}`}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <pattern id="plate-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#C9BFAC" strokeOpacity=".45" strokeWidth=".6" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#plate-grid)" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${30 + i * 72} 70)`}>
            <path d="M0 200V60a28 28 0 0 1 56 0v140" fill="none" stroke="#1B4332" strokeOpacity=".55" strokeWidth="1.2" />
            <path d="M8 200V62a20 20 0 0 1 40 0v138" fill="none" stroke="#1B4332" strokeOpacity=".25" strokeWidth=".8" />
          </g>
        ))}
        <path d="M0 270H400" stroke="#1B4332" strokeOpacity=".5" />
      </svg>
      <span className="absolute left-4 right-4 top-3 font-display text-sm italic text-forest/80">{label}</span>
    </div>
  )
}
