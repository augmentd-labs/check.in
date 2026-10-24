import { createClient } from '@/lib/supabase/server'
import { getDictionary } from '@/lib/i18n'
import { getCompany } from '@/lib/branding'
import { Sidebar } from '@/components/portal/sidebar'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const [{ data: { user } }, company] = await Promise.all([supabase.auth.getUser(), getCompany()])
  const { dict, locale } = getDictionary()

  let guestName: string | null = null
  if (user) {
    const { data } = await supabase
      .from('guests')
      .select('first_name, last_name')
      .eq('id', user.id)
      .single() as unknown as { data: { first_name: string | null; last_name: string | null } | null }
    if (data?.first_name) {
      guestName = [data.first_name, data.last_name].filter(Boolean).join(' ')
    }
  }

  return (
    <div className="flex min-h-screen bg-paper-sunken">
      <Sidebar guestName={guestName} nav={dict.nav} locale={locale} company={company} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
