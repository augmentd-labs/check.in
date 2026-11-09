'use client'
import { CompanyLogo } from '@/components/brand/company-logo'
import type { CompanyBranding } from '@/lib/branding/types'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Brand, Icon, type IconName } from '@/components/workspace/icon'
const items: { label: string; href: string; icon: IconName }[] = [
  { label: 'Company & branding', href: '/admin/company', icon: 'settings' },
  { label: 'Overview', href: '/admin', icon: 'grid' },
  { label: 'Companies', href: '/admin/companies', icon: 'building' },
  { label: 'Apartments', href: '/admin/apartments', icon: 'home' },
  { label: 'Landing pages', href: '/admin/pages', icon: 'page' },
  { label: 'Check-ins', href: '/admin/checkins', icon: 'key' },
  { label: 'Guests', href: '/admin/guests', icon: 'users' },
  { label: 'Property settings', href: '/admin/properties', icon: 'settings' },
  { label: 'Exports', href: '/admin/exports', icon: 'page' },
]
export function AdminSidebar({ company }: { company?: CompanyBranding }) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className="mobile-menu icon-button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Toggle navigation"
      >
        <Icon name={open ? 'close' : 'menu'} />
      </button>
      <aside
        className={`workspace-sidebar admin-sidebar ${open ? 'is-open' : ''}`}
      >
        <Link className="brand-link" href="/admin">
          <Brand />
        </Link>
        {company && <CompanyLogo company={company} height={28} textClassName="text-sm" />}
        <div className="workspace-label">HOSPITALITY WORKSPACE</div>
        <div className="workspace-switch">
          <span className="workspace-avatar">W</span>
          <div>
            <strong>Your workspace</strong>
            <small>Company design & operations</small>
          </div>
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav aria-label="Administration">
          {items.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              onClick={() => setOpen(false)}
              className={`workspace-nav ${pathname === i.href ? 'active' : ''}`}
            >
              <Icon name={i.icon} size={18} />
              {i.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Link className="workspace-nav" href="/dashboard">
            <Icon name="home" size={18} />
            Guest portal
          </Link>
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
            <span className="user-avatar">A</span>
            <div>
              <strong>Administrator</strong>
              <small>Your hospitality workspace</small>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>
    </>
  )
}
