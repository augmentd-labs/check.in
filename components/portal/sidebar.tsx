'use client'
import { CompanyLogo } from '@/components/brand/company-logo'
import type { CompanyBranding } from '@/lib/branding/types'
import { LangSwitcher } from '@/components/lang-switcher'
import type { Locale } from '@/lib/i18n/client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Brand, Icon, type IconName } from '@/components/workspace/icon'
const items: { label: string; href: string; icon: IconName }[] = [
  { label: 'Your reservations', href: '/dashboard', icon: 'home' },
  { label: 'Invoices', href: '/invoices', icon: 'page' },
  { label: 'Travel companions', href: '/guests', icon: 'users' },
  { label: 'Your profile', href: '/profile', icon: 'heart' },
  { label: 'Link a booking', href: '/claim', icon: 'key' },
]
export function Sidebar({ guestName, company, locale = 'en' }: { guestName: string | null; company?: CompanyBranding; locale?: Locale }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className="mobile-menu icon-button"
        onClick={() => setOpen(!open)}
        aria-label="Toggle navigation"
        aria-expanded={open}
      >
        <Icon name={open ? 'close' : 'menu'} />
      </button>
      <aside className={`workspace-sidebar ${open ? 'is-open' : ''}`}>
        <Link href="/dashboard" className="brand-link">
          <Brand />
        </Link>
        {company && <CompanyLogo company={company} height={28} textClassName="text-sm" />}
        <div className="workspace-label">YOUR STAY, MADE SIMPLE</div>
        <div className="workspace-switch">
          <span className="workspace-avatar">
            <Icon name="heart" size={16} />
          </span>
          <div>
            <strong>Make yourself at home</strong>
            <small>
              {process.env.NEXT_PUBLIC_PROPERTY_NAME || 'Your guest portal'}
            </small>
          </div>
        </div>
        <p className="nav-caption">YOUR STAY</p>
        <nav aria-label="Guest portal">
          {items.map((i) => (
            <Link
              href={i.href}
              key={i.href}
              className={`workspace-nav ${pathname.startsWith(i.href) ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              <Icon name={i.icon} size={18} />
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-note">
          <span className="small-illustration">
            <Icon name="leaf" size={27} />
          </span>
          <strong>A little room to enjoy your stay.</strong>
          <p>
            Your bookings and travel details,
            <br />
            all together in one place.
          </p>
          <Link href="/welcome">
            Check in online <Icon name="arrow" size={15} />
          </Link>
        </div>
        <div className="sidebar-bottom"><LangSwitcher locale={locale}/>
          <button
            className="workspace-nav"
            onClick={async () => {
              await createClient().auth.signOut()
              router.push('/login')
            }}
          >
            <Icon name="arrow" size={18} />
            Sign out
          </button>
          <div className="workspace-user">
            <span className="user-avatar">{guestName?.slice(0, 1) || 'G'}</span>
            <div>
              <strong>{guestName || 'Our guest'}</strong>
              <small>A more personal way to stay.</small>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
