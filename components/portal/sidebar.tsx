'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LangSwitcher } from '@/components/lang-switcher'
import type { Dictionary, Locale } from '@/lib/i18n/client'
import type { CompanyBranding } from '@/lib/branding/types'
import { CompanyLogo } from '@/components/brand/company-logo'
import { Wordmark } from '@/components/brand/wordmark'

type Nav = Dictionary['nav']

const NAV_HREFS = [
  {
    key: 'reservations' as const,
    href: '/dashboard',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    key: 'invoices' as const,
    href: '/invoices',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    key: 'guests' as const,
    href: '/guests',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
  {
    key: 'profile' as const,
    href: '/profile',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
  },
  {
    key: 'claimBooking' as const,
    href: '/claim',
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
      </svg>
    ),
  },
]

export function Sidebar({ guestName, nav, locale, company }: {
  guestName: string | null
  nav: Nav
  locale: Locale
  company: CompanyBranding
}) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-paper border-r border-line text-ink">
      {/* Company logo + product wordmark */}
      <div className="px-6 pt-6 pb-5 border-b border-line">
        <Link href="/dashboard" className="block" aria-label={company.name}>
          <CompanyLogo company={company} height={32} textClassName="text-xl block" />
        </Link>
        <div className="mt-3 flex items-center gap-2">
          <Wordmark size="sm" />
          <span className="eyebrow">guest portal</span>
        </div>
      </div>

      {/* Guest greeting */}
      {guestName && (
        <div className="px-6 py-3 border-b border-line bg-cream-soft/60">
          <p className="text-xs text-stone">{nav.welcomeBack}</p>
          <p className="text-sm font-medium text-ink truncate">{guestName}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_HREFS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-ink text-white'
                  : 'text-ink-soft hover:bg-paper-sunken hover:text-ink'
              }`}
            >
              {item.icon}
              {nav[item.key]}
            </Link>
          )
        })}
      </nav>

      {/* Sign out + language switcher */}
      <div className="px-3 py-4 border-t border-line space-y-1">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-ink-soft hover:bg-paper-sunken hover:text-ink transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {nav.signOut}
        </button>
        <div className="flex justify-end px-3 pt-1">
          <LangSwitcher locale={locale} className="text-xs font-semibold tracking-wide text-stone hover:text-ink transition-colors px-2.5 py-1 rounded-pill border border-line-strong hover:border-ink" />
        </div>
      </div>
    </aside>
  )
}
