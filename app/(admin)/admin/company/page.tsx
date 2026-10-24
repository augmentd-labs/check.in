import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCompany, describeLogoSpec } from '@/lib/branding'
import { LOGO_ACCEPT, LOGO_SPEC } from '@/lib/branding/logo-spec'
import { CompanyForm } from './company-form'

export const dynamic = 'force-dynamic'

export default async function AdminCompanyPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.app_metadata?.role !== 'admin') redirect('/dashboard')

  const company = await getCompany()

  return (
    <div className="px-6 py-8 max-w-4xl">
      <p className="eyebrow mb-2">Settings</p>
      <h1 className="text-2xl mb-1">Company &amp; branding</h1>
      <p className="text-sm text-stone mb-8">
        The company name and logo appear in the guest portal, the online check-in, the admin area and in e-mails.
      </p>

      {!company.id && (
        <div className="card p-4 mb-6 border-warning/40 bg-warning-wash text-warning text-sm">
          No company row found. Run <code className="font-mono">npm run db:migrate</code> to apply migration 011 before editing branding.
        </div>
      )}

      <CompanyForm
        company={company}
        accept={LOGO_ACCEPT}
        spec={describeLogoSpec()}
        maxBytes={LOGO_SPEC.maxBytes}
      />
    </div>
  )
}
