import { getCompany } from '@/lib/branding'
import { AdminSidebar } from '@/components/admin/sidebar'
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const company = await getCompany()
  return (
    <div className="admin-shell">
      <AdminSidebar company={company} />
      <main className="admin-main">{children}</main>
    </div>
  )
}
