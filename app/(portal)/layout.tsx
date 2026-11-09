import { getLocale } from '@/lib/i18n'
import { getCompany } from '@/lib/branding'
import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/components/portal/sidebar'

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const company = await getCompany()
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let guestName: string | null = null
  if (user) {
    const { data } = (await supabase
      .from('guests')
      .select('first_name, last_name')
      .eq('id', user.id)
      .single()) as unknown as {
      data: { first_name: string | null; last_name: string | null } | null
    }
    if (data?.first_name) {
      guestName = [data.first_name, data.last_name].filter(Boolean).join(' ')
    }
  }

  return (
    <div className="admin-shell portal-shell">
      <Sidebar guestName={guestName} company={company} locale={getLocale()} />
      <main className="admin-main portal-main">{children}</main>
    </div>
  )
}
