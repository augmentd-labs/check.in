'use client'

import { AtlasLogo } from '@/components/brand/atlas-logo'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Brand, Icon, type IconName } from './icon'
import {
  apartmentPath,
  companyPath,
  slugify,
  type Apartment,
  type Company,
} from '@/lib/workspace/data'
import { saveWorkspace, useWorkspace } from '@/lib/workspace/store'

export type WorkspaceView = 'overview' | 'companies' | 'apartments' | 'pages'
const navigation: { view: WorkspaceView; label: string; icon: IconName }[] = [
  { view: 'overview', label: 'Overview', icon: 'grid' },
  { view: 'companies', label: 'Companies', icon: 'building' },
  { view: 'apartments', label: 'Apartments', icon: 'home' },
  { view: 'pages', label: 'Landing pages', icon: 'page' },
]
export function Workspace({
  view = 'overview',
  embedded = false,
}: {
  view?: WorkspaceView
  embedded?: boolean
}) {
  const data = useWorkspace()
  const [companyId, setCompanyId] = useState('all')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [modal, setModal] = useState<'company' | 'apartment' | 'help' | null>(
    null,
  )
  const [editing, setEditing] = useState<Company | Apartment | null>(null)
  const [toast, setToast] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [editorCompany, setEditorCompany] = useState('atlas-apartments')
  const selectedCompany = data.companies.find((c) => c.id === companyId)
  const companies = data.companies.filter(
    (c) =>
      (companyId === 'all' || c.id === companyId) &&
      `${c.name} ${c.city}`.toLowerCase().includes(query.toLowerCase()),
  )
  const apartments = data.apartments.filter(
    (a) =>
      (companyId === 'all' || a.companyId === companyId) &&
      (status === 'all' || a.status === status) &&
      `${a.name} ${a.city} ${data.companies.find((c) => c.id === a.companyId)?.name}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  const totalApartments = data.apartments.filter(
    (a) => companyId === 'all' || a.companyId === companyId,
  )
  const activeCompanies = data.companies.filter(
    (c) => companyId === 'all' || c.id === companyId,
  )
  const currentEditor =
    data.companies.find((c) => c.id === editorCompany) || data.companies[0]
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [toast])
  function commit(next: typeof data, message: string) {
    try {
      saveWorkspace(next)
      setToast(message)
      return true
    } catch {
      setToast(
        'Could not save. Your browser storage may be full or unavailable.',
      )
      return false
    }
  }
  function openNew(kind: 'company' | 'apartment') {
    setEditing(null)
    setModal(kind)
  }
  const titles = {
    overview: 'A warm welcome starts here.',
    companies: 'Great stays. Individual identities.',
    apartments: 'Every apartment, thoughtfully managed.',
    pages: 'A first impression that feels like home.',
  }
  const descriptions = {
    overview:
      'Your companies, apartments, and guest experiences. All in one place.',
    companies:
      'Give every company its own brand, apartments, and place to welcome guests.',
    apartments:
      'One beautiful guest experience, with the details that make each stay unique.',
    pages:
      'Shape a beautiful home for each company. One shared design, entirely their own.',
  }
  const href = (v: WorkspaceView) =>
    embedded ? `/admin/${v === 'overview' ? '' : v}` : `/?view=${v}`
  return (
    <div className={embedded ? 'workspace-content' : 'workspace-shell'}>
      {!embedded && (
        <>
          <button
            className="mobile-menu icon-button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} />
          </button>
          {mobileOpen && (
            <button
              className="sidebar-backdrop"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            />
          )}
          <aside className={`workspace-sidebar ${mobileOpen ? 'is-open' : ''}`}>
            <Link href="/" className="brand-link">
              <Brand />
            </Link>
            <div className="workspace-label">HOSPITALITY WORKSPACE</div>
            <div className="workspace-switch">
              <span className="workspace-avatar">W</span>
              <div>
                <strong>Your workspace</strong>
                <small>Multiple companies. One home.</small>
              </div>
              <Icon name="chevron" size={16} />
            </div>
            <p className="nav-caption">WORKSPACE</p>
            <nav aria-label="Workspace">
              {navigation.map((item) => (
                <Link
                  key={item.view}
                  href={href(item.view)}
                  onClick={() => setMobileOpen(false)}
                  className={`workspace-nav ${view === item.view ? 'active' : ''}`}
                >
                  <Icon name={item.icon} />
                  {item.label}
                  {item.view === 'companies' && (
                    <span className="nav-count">{data.companies.length}</span>
                  )}
                </Link>
              ))}
            </nav>
            <div className="sidebar-note">
              <span className="small-illustration">
                <Icon name="leaf" size={28} />
              </span>
              <strong>A stay worth remembering.</strong>
              <p>
                Little details. Better welcomes.
                <br />
                Happier guests.
              </p>
              <Link href="/check-in/atlas-apartments">
                Explore the guest experience <Icon name="arrow" size={15} />
              </Link>
            </div>
            <div className="sidebar-bottom">
              <button
                className="workspace-nav"
                onClick={() => setModal('help')}
              >
                <Icon name="help" />
                Help & getting started
              </button>
              <div className="workspace-user">
                <span className="user-avatar">JD</span>
                <div>
                  <strong>Design workspace</strong>
                  <small>Local preview</small>
                </div>
                <span className="online-dot" />
              </div>
            </div>
          </aside>
        </>
      )}
      <div className="workspace-body">
        <header className="workspace-topbar">
          <div className="breadcrumb">
            Workspace <span>/</span>{' '}
            <strong>{navigation.find((n) => n.view === view)?.label}</strong>
          </div>
          <div className="topbar-right">
            <span className="preview-chip">
              <span />
              Design preview
            </span>
            <Link
              href="/login"
              className="user-avatar small"
              aria-label="Sign in to your account"
            >
              JD
            </Link>
          </div>
        </header>
        <main className="workspace-main">
          <div className="page-heading">
            <div>
              <p className="eyebrow">
                A LITTLE MORE PERSONAL. A LOT MORE CONNECTED.
              </p>
              <h1>{titles[view]}</h1>
              <p className="page-description">{descriptions[view]}</p>
            </div>
            <button
              className="button button-primary"
              onClick={() =>
                openNew(view === 'apartments' ? 'apartment' : 'company')
              }
            >
              <Icon name="plus" size={17} />
              {view === 'apartments' ? 'Add apartment' : 'Add company'}
            </button>
          </div>
          <div className="workspace-filter">
            <label className="company-select">
              <Icon name="building" size={17} />
              <select
                aria-label="Filter by company"
                value={companyId}
                onChange={(e) => {
                  setCompanyId(e.target.value)
                  if (e.target.value !== 'all') setEditorCompany(e.target.value)
                }}
              >
                <option value="all">All companies</option>
                {data.companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <Icon name="chevron" size={15} />
            </label>
            <span className="filter-description">
              {selectedCompany
                ? selectedCompany.city
                : 'A little overview of your hospitality world'}
            </span>
            <span className="sample-label">
              Sample content · edits saved in this browser
            </span>
          </div>
          {(view === 'overview' || view === 'companies') && (
            <div className="stats-grid">
              {[
                {
                  label: 'Companies',
                  value: activeCompanies.length,
                  detail: 'Unique brands, one workspace',
                  icon: 'building',
                },
                {
                  label: 'Apartments',
                  value: totalApartments.length,
                  detail: 'Places that feel like home',
                  icon: 'home',
                },
                {
                  label: 'Guest guides',
                  value: totalApartments.filter((a) => a.status === 'published')
                    .length,
                  detail: 'Ready for a warm welcome',
                  icon: 'key',
                },
                {
                  label: 'Landing pages',
                  value: activeCompanies.filter((c) => c.published).length,
                  detail: 'Company pages marked ready',
                  icon: 'globe',
                },
              ].map((s) => (
                <div className="stat-card" key={s.label}>
                  <div className="stat-top">
                    <span>{s.label}</span>
                    <Icon name={s.icon as IconName} size={19} />
                  </div>
                  <strong>{String(s.value).padStart(2, '0')}</strong>
                  <small>{s.detail}</small>
                </div>
              ))}
            </div>
          )}
          {(view === 'overview' || view === 'companies') && (
            <>
              <div className="section-heading">
                <div>
                  <h2>
                    Your companies{' '}
                    <span className="count-pill">{companies.length}</span>
                  </h2>
                  <p>Different brands. The same thoughtful hospitality.</p>
                </div>
                <label className="search-field">
                  <Icon name="search" size={17} />
                  <input
                    aria-label="Search companies"
                    placeholder="Find a company…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                  <kbd>⌕</kbd>
                </label>
              </div>
              <div className="company-grid">
                {companies.map((company) => (
                  <article className="company-card" key={company.id}>
                    <div className="company-cover">
                      <img
                        src={company.image}
                        alt={`Interior from ${company.name}`}
                      />
                      <span
                        className={`status-pill ${company.published ? 'published' : 'draft'}`}
                      >
                        <span />
                        {company.published ? 'Page ready' : 'Draft page'}
                      </span>
                      <div className="cover-location">
                        <Icon name="pin" size={14} />
                        {company.city.split(',')[0]}
                      </div>
                    </div>
                    <div className="company-card-body">
                      <span
                        className="company-monogram"
                        style={{ background: company.color }}
                      >
                        {company.id === 'atlas-apartments' ? <AtlasLogo /> : company.initials}
                      </span>
                      <div className="company-card-title">
                        <div>
                          <h3>{company.name}</h3>
                          <p>{company.city}</p>
                        </div>
                        <button
                          className="icon-button"
                          aria-label={`Edit ${company.name}`}
                          onClick={() => {
                            setEditing(company)
                            setModal('company')
                          }}
                        >
                          <Icon name="settings" size={18} />
                        </button>
                      </div>
                      <div className="company-card-facts">
                        <span>
                          <Icon name="home" size={16} />
                          <strong>
                            {
                              data.apartments.filter(
                                (a) => a.companyId === company.id,
                              ).length
                            }
                          </strong>{' '}
                          apartments
                        </span>
                        <span>
                          <Icon name="page" size={16} />
                          Branded landing page
                        </span>
                      </div>
                      <div className="company-url">
                        <Icon name="globe" size={14} />
                        <span>/check-in/{company.slug}</span>
                        <button
                          className="icon-button"
                          aria-label={`Copy link for ${company.name}`}
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(
                                `${location.origin}${companyPath(company)}`,
                              )
                              setToast('Company link copied')
                            } catch {
                              setToast(
                                'Copy is unavailable. Open the company page to copy its address.',
                              )
                            }
                          }}
                        >
                          <Icon name="copy" size={14} />
                        </button>
                      </div>
                      <div className="company-card-actions">
                        <button
                          onClick={() => {
                            setCompanyId(company.id)
                            setEditorCompany(company.id)
                            setEditing(company)
                            setModal('company')
                          }}
                        >
                          Manage company <Icon name="arrow" size={16} />
                        </button>
                        <Link
                          href={`${companyPath(company)}${company.published ? '' : '?preview=1'}`}
                          aria-label={`Preview ${company.name}`}
                        >
                          <Icon name="external" size={17} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
                <button
                  className="add-company-card"
                  onClick={() => openNew('company')}
                >
                  <span>
                    <Icon name="plus" size={25} />
                  </span>
                  <strong>Room for another company?</strong>
                  <p>
                    A new brand. A fresh beginning.
                    <br />
                    Bring it all together here.
                  </p>
                  <b>
                    Add a company <Icon name="arrow" size={16} />
                  </b>
                </button>
              </div>
            </>
          )}
          {(view === 'overview' || view === 'apartments') && (
            <section className="apartments-section">
              <div className="section-heading">
                <div>
                  <h2>
                    {view === 'overview'
                      ? 'A few places to call home'
                      : 'Your apartments'}{' '}
                    <span className="count-pill">{apartments.length}</span>
                  </h2>
                  <p>
                    {view === 'overview'
                      ? 'A glimpse of the spaces behind your guest experiences.'
                      : 'Manage the details. Preview the welcome.'}
                  </p>
                </div>
                {view === 'overview' ? (
                  <Link className="text-link" href={href('apartments')}>
                    View all apartments <Icon name="arrow" size={16} />
                  </Link>
                ) : (
                  <div className="apartment-filters">
                    <label className="search-field">
                      <Icon name="search" size={17} />
                      <input
                        aria-label="Search apartments"
                        placeholder="Find an apartment…"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </label>
                    <select
                      className="status-select"
                      aria-label="Apartment status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="all">All statuses</option>
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                )}
              </div>
              <div className="apartment-grid">
                {(view === 'overview'
                  ? apartments.slice(0, 3)
                  : apartments
                ).map((apartment) => {
                  const company = data.companies.find(
                    (c) => c.id === apartment.companyId,
                  )!
                  return (
                    <article className="apartment-card" key={apartment.id}>
                      <div className="apartment-cover">
                        <img src={apartment.image} alt={apartment.name} />
                        <span className={`status-pill ${apartment.status}`}>
                          <span />
                          {apartment.status === 'published'
                            ? 'Guide ready'
                            : 'Draft guide'}
                        </span>
                        <Link
                          className="photo-link"
                          href={`${apartmentPath(company, apartment)}${apartment.status === 'draft' || !company.published ? '?preview=1' : ''}`}
                          aria-label={`Preview ${apartment.name}`}
                        >
                          <Icon name="external" size={16} />
                        </Link>
                      </div>
                      <div className="apartment-card-body">
                        <span
                          className="apartment-brand"
                          style={{ color: company.color }}
                        >
                          {company.name}
                        </span>
                        <h3>{apartment.name}</h3>
                        <p>
                          <Icon name="pin" size={14} />
                          {apartment.address}, {apartment.city}
                        </p>
                        <div className="apartment-amenities">
                          <span>
                            <Icon name="bed" size={15} />
                            {apartment.bedrooms} bedroom
                            {apartment.bedrooms > 1 ? 's' : ''}
                          </span>
                          <span>
                            <Icon name="users" size={15} />
                            {apartment.guests} guests
                          </span>
                          <button
                            onClick={() => {
                              setEditing(apartment)
                              setModal('apartment')
                            }}
                          >
                            Edit guide <Icon name="arrow" size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
              {!apartments.length && (
                <div className="empty-state">
                  <Icon name="home" size={30} />
                  <h3>No apartments here yet</h3>
                  <p>
                    Try another filter or add a place to welcome your guests.
                  </p>
                  <button
                    className="button button-primary"
                    onClick={() => openNew('apartment')}
                  >
                    Add apartment
                  </button>
                </div>
              )}
            </section>
          )}
          {view === 'pages' && currentEditor && (
            <LandingEditor
              key={currentEditor.id + currentEditor.headline}
              company={currentEditor}
              companies={activeCompanies}
              select={setEditorCompany}
              onSave={(company) =>
                commit(
                  {
                    ...data,
                    companies: data.companies.map((c) =>
                      c.id === company.id ? company : c,
                    ),
                  },
                  'Landing page saved in this browser',
                )
              }
            />
          )}
          {view === 'overview' && (
            <section className="experience-banner">
              <div className="experience-mark">
                <Icon name="heart" size={26} />
              </div>
              <div>
                <p className="eyebrow">ONE THOUGHTFUL EXPERIENCE</p>
                <h2>From the first hello to feeling at home.</h2>
                <p>
                  Branded landing pages and helpful guest guides, beautifully
                  connected.
                </p>
              </div>
              <Link
                className="button button-outline"
                href="/check-in/atlas-apartments/apartments/sky-park-i"
              >
                Take a guest tour <Icon name="arrow" size={16} />
              </Link>
            </section>
          )}
          <footer className="workspace-footer">
            <span>
              <Brand /> <a href="https://augmentd.eu" target="_blank" rel="noreferrer">by Augmentd Labs</a>
            </span>
            <span>Thoughtful stays start with the little things.</span>
          </footer>
        </main>
      </div>
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" size={18} />
          {toast}
          <button
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      {modal && (
        <EditorModal
          title={
            modal === 'help'
              ? 'Your hospitality workspace'
              : `${editing ? 'Edit' : 'Add'} ${modal === 'company' ? 'company' : 'apartment'}`
          }
          close={() => {
            setModal(null)
            setEditing(null)
          }}
        >
          {modal === 'help' ? (
            <div className="help-content">
              <p>
                Start with a company, add its apartments, then shape its landing
                page. Each apartment gets a matching guest guide.
              </p>
              <p>
                This is a visual prototype. Sample companies and your edits are
                stored in this browser only. No reservations, private access
                codes, or production settings are changed.
              </p>
              <Link className="button button-primary" href="/check-in/atlas-apartments">
                Explore a company page <Icon name="arrow" size={16} />
              </Link>
              <Link className="text-link" href="/login">
                Sign in to the existing booking app{' '}
                <Icon name="arrow" size={16} />
              </Link>
            </div>
          ) : (
            <EntityForm
              kind={modal}
              editing={editing}
              companies={data.companies}
              defaultCompany={
                companyId === 'all' ? data.companies[0]?.id : companyId
              }
              onSave={(values) => {
                if (modal === 'company') {
                  const company = values as Company
                  if (
                    data.companies.some(
                      (c) => c.slug === company.slug && c.id !== company.id,
                    )
                  )
                    return 'A company already uses this URL. Choose another name or slug.'
                  if (
                    commit(
                      {
                        ...data,
                        companies: editing
                          ? data.companies.map((c) =>
                              c.id === company.id ? company : c,
                            )
                          : [...data.companies, company],
                      },
                      `Company ${editing ? 'updated' : 'added'}`,
                    )
                  ) {
                    setModal(null)
                    setEditing(null)
                  }
                } else {
                  const apartment = values as Apartment
                  if (
                    data.apartments.some(
                      (a) =>
                        a.companyId === apartment.companyId &&
                        a.slug === apartment.slug &&
                        a.id !== apartment.id,
                    )
                  )
                    return 'This company already has an apartment with that URL.'
                  if (
                    commit(
                      {
                        ...data,
                        apartments: editing
                          ? data.apartments.map((a) =>
                              a.id === apartment.id ? apartment : a,
                            )
                          : [...data.apartments, apartment],
                      },
                      `Apartment ${editing ? 'updated' : 'added'}`,
                    )
                  ) {
                    setModal(null)
                    setEditing(null)
                  }
                }
                return undefined
              }}
            />
          )}
        </EditorModal>
      )}
    </div>
  )
}

function EditorModal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="editor-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-heading">
        <div>
          <p className="eyebrow">MAKE IT YOUR OWN</p>
          <h2>{title}</h2>
        </div>
        <button
          className="icon-button"
          onClick={close}
          aria-label="Close dialog"
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
function EntityForm({
  kind,
  editing,
  companies,
  defaultCompany,
  onSave,
}: {
  kind: 'company' | 'apartment'
  editing: Company | Apartment | null
  companies: Company[]
  defaultCompany?: string
  onSave: (value: Company | Apartment) => string | undefined
}) {
  const company = kind === 'company' ? (editing as Company | null) : null
  const apartment = kind === 'apartment' ? (editing as Apartment | null) : null
  const [error, setError] = useState('')
  const [name, setName] = useState(editing?.name || '')
  return (
    <form
      className="entity-form"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const get = (key: string) => String(f.get(key) || '').trim()
        const slug = slugify(get('slug') || get('name'))
        if (!slug) {
          setError('Please enter a name that can be used in a URL.')
          return
        }
        let value: Company | Apartment
        if (kind === 'company')
          value = {
            id: company?.id || crypto.randomUUID(),
            name: get('name'),
            slug,
            initials: get('name')
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => s[0])
              .join('')
              .toUpperCase(),
            city: get('city'),
            color: get('color'),
            email: get('email'),
            phone: get('phone'),
            headline: company?.headline || `Feel at home with ${get('name')}.`,
            description:
              company?.description ||
              'Thoughtfully designed spaces and a warm welcome. Find your next stay with us.',
            image: get('image'),
            published: company?.published || false,
          }
        else
          value = {
            id: apartment?.id || crypto.randomUUID(),
            name: get('name'),
            slug,
            companyId: get('companyId'),
            address: get('address'),
            city: get('city'),
            bedrooms: Number(get('bedrooms')),
            guests: Number(get('guests')),
            floor: get('floor'),
            price: Number(get('price')),
            image: get('image'),
            status: get('status') as Apartment['status'],
            arrival: get('arrival'),
            parking: get('parking'),
            checkin: get('checkin'),
            checkout: get('checkout'),
          }
        setError(onSave(value) || '')
      }}
    >
      <label>
        {kind === 'company' ? 'Company' : 'Apartment'} name
        <input
          name="name"
          required
          maxLength={70}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={
            kind === 'company'
              ? 'Your hospitality brand'
              : 'A place with a personality'
          }
        />
      </label>
      <label>
        URL slug
        <input
          name="slug"
          defaultValue={editing?.slug}
          placeholder={slugify(name) || 'your-name'}
        />
        <small>Used in the guest-facing page address.</small>
      </label>
      {kind === 'company' ? (
        <>
          <label>
            City & country
            <input
              name="city"
              required
              defaultValue={company?.city}
              placeholder="Bratislava, Slovakia"
            />
          </label>
          <div className="form-row">
            <label>
              Contact email
              <input
                name="email"
                type="email"
                required
                defaultValue={company?.email}
                placeholder="hello@company.com"
              />
            </label>
            <label>
              Phone
              <input name="phone" type="tel" defaultValue={company?.phone} />
            </label>
          </div>
          <label className="color-field">
            Brand accent
            <input
              type="color"
              name="color"
              defaultValue={company?.color || '#526358'}
            />
          </label>
        </>
      ) : (
        <>
          <label>
            Company
            <select
              name="companyId"
              required
              defaultValue={apartment?.companyId || defaultCompany}
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <div className="form-row">
            <label>
              Street address
              <input
                name="address"
                required
                defaultValue={apartment?.address}
              />
            </label>
            <label>
              City
              <input name="city" required defaultValue={apartment?.city} />
            </label>
          </div>
          <div className="form-row">
            <label>
              Bedrooms
              <input
                name="bedrooms"
                type="number"
                min="0"
                max="20"
                required
                defaultValue={apartment?.bedrooms ?? 1}
              />
            </label>
            <label>
              Guests
              <input
                name="guests"
                type="number"
                min="1"
                max="50"
                required
                defaultValue={apartment?.guests ?? 2}
              />
            </label>
            <label>
              Floor
              <input
                name="floor"
                required
                defaultValue={apartment?.floor || '1st'}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              From / night (€)
              <input
                name="price"
                type="number"
                required
                min="0"
                defaultValue={apartment?.price ?? 120}
              />
            </label>
            <label>
              Guide status
              <select name="status" defaultValue={apartment?.status || 'draft'}>
                <option value="draft">Draft</option>
                <option value="published">Published in preview</option>
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Check-in from
              <input
                name="checkin"
                type="time"
                required
                defaultValue={apartment?.checkin || '16:00'}
              />
            </label>
            <label>
              Check-out before
              <input
                name="checkout"
                type="time"
                required
                defaultValue={apartment?.checkout || '10:00'}
              />
            </label>
          </div>
          <label>
            Arrival instructions
            <textarea
              name="arrival"
              required
              rows={3}
              defaultValue={apartment?.arrival}
              placeholder="Help your guests find their way. Keep private access codes out of public guides."
            />
          </label>
          <label>
            Parking instructions
            <textarea
              name="parking"
              required
              rows={2}
              defaultValue={apartment?.parking}
            />
          </label>
        </>
      )}
      <label>
        Cover photograph
        <select
          name="image"
          defaultValue={editing?.image || '/images/apartment-1.webp'}
        >
          <option value="/images/apartment-1.webp">
            Warm minimal · Sky Park
          </option>
          <option value="/images/apartment-2.webp">
            City dining · Panorama
          </option>
          <option value="/images/apartment-3.webp">
            Golden hour · Living room
          </option>
          <option value="/images/apartment-4.webp">
            Morning light · Apartment
          </option>
        </select>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <p className="form-note">Design preview · saved only in this browser.</p>
      <button className="button button-primary" type="submit">
        <Icon name="check" size={17} />
        {editing ? 'Save changes' : `Create ${kind}`}
      </button>
    </form>
  )
}
function LandingEditor({
  company,
  companies,
  select,
  onSave,
}: {
  company: Company
  companies: Company[]
  select: (id: string) => void
  onSave: (company: Company) => boolean
}) {
  const [headline, setHeadline] = useState(company.headline)
  const [description, setDescription] = useState(company.description)
  const [color, setColor] = useState(company.color)
  const [image, setImage] = useState(company.image)
  return (
    <div className="landing-editor">
      <form
        className="editor-panel entity-form"
        onSubmit={(e) => {
          e.preventDefault()
          const f = new FormData(e.currentTarget)
          onSave({
            ...company,
            headline,
            description,
            color,
            image,
            published: f.get('published') === 'on',
          })
        }}
      >
        <div>
          <p className="eyebrow">YOUR BRAND, YOUR WELCOME</p>
          <h2>Company landing page</h2>
          <p className="muted">Make a shared design feel entirely yours.</p>
        </div>
        <label>
          Company
          <select value={company.id} onChange={(e) => select(e.target.value)}>
            {companies.map((c) => (
              <option value={c.id} key={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Hero headline
          <input
            required
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={100}
          />
        </label>
        <label>
          Introduction
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
          />
        </label>
        <label className="color-field">
          Brand accent
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>
        <label>
          Hero photograph
          <select value={image} onChange={(e) => setImage(e.target.value)}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={`/images/apartment-${n}.webp`}>
                Apartment photograph {n}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox-label">
          <input
            name="published"
            type="checkbox"
            defaultChecked={company.published}
          />
          Make page visible in local preview
        </label>
        <p className="form-note">
          Drafts are hidden from public page views. Preview links can still open
          them. Publishing here affects this browser only.
        </p>
        <div className="editor-actions">
          <button className="button button-primary" type="submit">
            Save page <Icon name="check" size={16} />
          </button>
          <Link
            className="button button-outline"
            href={`${companyPath(company)}?preview=1`}
          >
            Open preview <Icon name="external" size={16} />
          </Link>
        </div>
      </form>
      <div className="landing-preview">
        <div className="browser-bar">
          <span />
          <span />
          <span />
          <p>checkin.yourdomain.com/check-in/{company.slug}</p>
        </div>
        <div className="mini-landing">
          <header>
            <span style={{ color }}>{company.name}</span>
            <small>APARTMENTS &nbsp; ABOUT &nbsp; CONTACT</small>
          </header>
          <div className="mini-hero">
            <img src={image} alt="Landing page cover preview" />
            <div>
              <p>A MORE PERSONAL WAY TO STAY</p>
              <h2>{headline}</h2>
              <span style={{ background: color }}>
                Find your stay <Icon name="arrow" size={15} />
              </span>
            </div>
          </div>
          <div className="mini-intro">
            <p>ROOM TO MAKE YOURSELF AT HOME</p>
            <h3>Good places. Beautiful moments.</h3>
            <p>{description}</p>
            <div>
              <span>
                <Icon name="key" />
                Easy arrivals
              </span>
              <span>
                <Icon name="heart" />
                Thoughtful details
              </span>
              <span>
                <Icon name="pin" />
                Feel local
              </span>
            </div>
          </div>
        </div>
        <p className="preview-caption">
          <Icon name="globe" size={15} />
          Live design preview · save to update the guest-facing page
        </p>
      </div>
    </div>
  )
}
