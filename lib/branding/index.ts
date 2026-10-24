import 'server-only'
import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/admin'
import type { CompanyBranding } from './types'

export { LOGO_SPEC, LOGO_ACCEPT, describeLogoSpec, validateLogo } from './logo-spec'
export type { CompanyBranding } from './types'

export const LOGO_BUCKET = 'company-logos'

export const DEFAULT_COMPANY_NAME = process.env.NEXT_PUBLIC_PROPERTY_NAME ?? 'Atlas Apartments'

const FALLBACK: CompanyBranding = {
  id: null,
  name: DEFAULT_COMPANY_NAME,
  logoUrl: null,
  logoPath: null,
  website: null,
  supportEmail: null,
  supportPhone: null,
}

export function logoPublicUrl(logoPath: string | null, updatedAt?: string | null): string | null {
  if (!logoPath) return null
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL
  if (!base) return null
  const bust = updatedAt ? `?v=${encodeURIComponent(new Date(updatedAt).getTime().toString(36))}` : ''
  return `${base}/storage/v1/object/public/${LOGO_BUCKET}/${logoPath}${bust}`
}

type CompanyRow = {
  id: string
  name: string
  logo_path: string | null
  logo_updated_at: string | null
  website: string | null
  support_email: string | null
  support_phone: string | null
}

/**
 * Returns the branding of the operating company. The app currently runs one
 * company per deployment (the default row created by migration 011), but the
 * table and storage layout are per-company so more can be added later.
 *
 * Uses the service-role client because the welcome page and e-mails need the
 * branding before the visitor is authenticated. Memoised per request.
 */
export const getCompany = cache(async (): Promise<CompanyBranding> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return FALLBACK
  try {
    const supabase = createAdminClient()
    const { data, error } = await supabase
      .from('companies')
      .select('id, name, logo_path, logo_updated_at, website, support_email, support_phone')
      .eq('is_default', true)
      .maybeSingle() as unknown as { data: CompanyRow | null; error: unknown }
    if (error || !data) return FALLBACK
    return {
      id: data.id,
      name: data.name || DEFAULT_COMPANY_NAME,
      logoUrl: logoPublicUrl(data.logo_path, data.logo_updated_at),
      logoPath: data.logo_path,
      website: data.website,
      supportEmail: data.support_email,
      supportPhone: data.support_phone,
    }
  } catch {
    return FALLBACK
  }
})
