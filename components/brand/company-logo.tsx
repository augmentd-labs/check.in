import { AtlasLogo } from './atlas-logo'
/* eslint-disable @next/next/no-img-element */
import type { CompanyBranding } from '@/lib/branding/types'

/**
 * Renders the company's uploaded logo (4:1 landscape) or, when none is set,
 * the company name in the display face. `height` is the rendered logo height in px.
 */
export function CompanyLogo({
  company,
  height = 32,
  className = '',
  textClassName = '',
}: {
  company: CompanyBranding
  height?: number
  className?: string
  textClassName?: string
}) {
  if (company.logoUrl) {
    return (
      <img
        src={company.logoUrl}
        alt={company.name}
        height={height}
        width={height * 4}
        style={{ height, width: 'auto', maxWidth: height * 4 }}
        className={`block object-contain object-left ${className}`}
        draggable={false}
      />
    )
  }
  if (company.name === 'Atlas Apartments') return <AtlasLogo className={className} />
  return (
    <span
      className={`font-display font-semibold tracking-tight text-ink leading-tight truncate ${textClassName}`}
      style={{ fontSize: Math.round(height * 0.6) }}
      title={company.name}
    >
      {company.name}
    </span>
  )
}
