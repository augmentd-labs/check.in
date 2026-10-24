import { AdminSidebar } from '@/components/admin/sidebar'
import { getCompany } from '@/lib/branding'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const company = await getCompany()
  return (
    <div className="flex min-h-screen bg-paper-sunken">
      <AdminSidebar company={company} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
