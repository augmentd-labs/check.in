import { getLocale } from '@/lib/i18n'
import { getCompany } from '@/lib/branding'
import { LangSwitcher } from '@/components/lang-switcher'
import { CompanyLogo } from '@/components/brand/company-logo'
import { Wordmark } from '@/components/brand/wordmark'

export default async function WelcomeLayout({ children }: { children: React.ReactNode }) {
  const locale = getLocale()
  const company = await getCompany()

  return (
    <div className="min-h-screen bg-paper-sunken flex flex-col">
      <header className="bg-paper border-b border-line">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <CompanyLogo company={company} height={28} textClassName="text-lg" />
            <span className="hidden sm:block w-px h-5 bg-line-strong" aria-hidden="true" />
            <Wordmark size="sm" className="hidden sm:inline-flex" />
          </div>
          <LangSwitcher
            locale={locale}
            className="text-xs font-semibold tracking-wide text-stone hover:text-ink transition-colors px-2.5 py-1 rounded-pill border border-line-strong hover:border-ink"
          />
        </div>
      </header>
      <main className="max-w-2xl mx-auto w-full px-4 py-8 flex-1">
        {children}
      </main>
      <footer className="py-6 text-center text-xs text-stone">
        {company.name}
        {company.supportEmail && <> · <a className="hover:text-ink" href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a></>}
        {company.supportPhone && <> · <a className="hover:text-ink" href={`tel:${company.supportPhone.replace(/\s+/g, '')}`}>{company.supportPhone}</a></>}
      </footer>
    </div>
  )
}
