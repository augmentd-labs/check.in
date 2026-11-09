export type CompanyBranding = {
  id: string | null
  name: string
  /** Public URL of the uploaded logo, or null to fall back to the name. */
  logoUrl: string | null
  logoPath: string | null
  website: string | null
  supportEmail: string | null
  supportPhone: string | null
}
