import Link from 'next/link'
import { getCompany } from '@/lib/branding'
import { CompanyLogo } from '@/components/brand/company-logo'
import { Wordmark } from '@/components/brand/wordmark'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const company = await getCompany()
  return (
    <div className="min-h-screen flex flex-col bg-paper-sunken">
      <header className="px-6 py-5">
        <div className="max-w-md mx-auto flex items-center justify-between gap-4">
          <Link href="/" aria-label={company.name} className="min-w-0">
            <CompanyLogo company={company} height={28} textClassName="text-lg" />
          </Link>
          <Wordmark size="sm" />
        </div>
      </header>
      {children}
      <footer className="py-6 text-center text-xs text-stone">
        {company.name}
        {company.website && <> · <a className="hover:text-ink" href={company.website} target="_blank" rel="noreferrer">{company.website.replace(/^https?:\/\//, '')}</a></>}
      </footer>
    </div>
  )
}
