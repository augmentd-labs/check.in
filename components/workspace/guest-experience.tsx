'use client'
import { AtlasLogo } from '@/components/brand/atlas-logo'
import Link from 'next/link'
import { useState, type CSSProperties } from 'react'
import { useWorkspace } from '@/lib/workspace/store'
import {
  apartmentPath,
  companyPath,
  type Apartment,
  type Company,
} from '@/lib/workspace/data'
import { Brand, Icon, type IconName } from './icon'

export function GuestExperience({
  companySlug,
  apartmentSlug,
  preview = false,
  domainMode = false,
}: {
  companySlug: string
  apartmentSlug?: string
  preview?: boolean
  domainMode?: boolean
}) {
  const data = useWorkspace()
  const company = data.companies.find((c) => c.slug === companySlug)
  const apartment = data.apartments.find(
    (a) => a.companyId === company?.id && a.slug === apartmentSlug,
  )
  const [tab, setTab] = useState('arrival')
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState('')
  const [guestFilter, setGuestFilter] = useState('all')
  const base = company ? (domainMode ? '/' : companyPath(company)) : '/'
  const guidePath = (a: Apartment) =>
    `${domainMode ? `/apartments/${a.slug}` : apartmentPath(company!, a)}${preview ? '?preview=1' : ''}`
  if (
    !company ||
    (!preview && !company.published) ||
    (apartmentSlug &&
      (!apartment || (!preview && apartment.status !== 'published')))
  )
    return (
      <div className="guest-unavailable">
        <Brand />
        <Icon name="home" size={40} />
        <h1>This welcome isn’t quite ready.</h1>
        <p>The page may still be a draft, or the address may have changed.</p>
        <Link
          className="button button-primary"
          href={company && company.published ? base : '/'}
        >
          Back to {company?.published ? company.name : 'the workspace'}{' '}
          <Icon name="arrow" size={16} />
        </Link>
      </div>
    )
  const apartments = data.apartments.filter(
    (a) =>
      a.companyId === company.id &&
      (preview || a.status === 'published') &&
      a.name.toLowerCase().includes(search.toLowerCase()) &&
      (guestFilter === 'all' || a.guests >= Number(guestFilter)),
  )
  return (
    <div
      className="guest-site"
      style={{ '--brand-accent': company.color } as CSSProperties}
    >
      {preview && (
        <div className="guest-preview-banner">
          Design preview · sample content and local edits{' '}
          <Link href="/?view=pages">
            Back to workspace <Icon name="arrow" size={14} />
          </Link>
        </div>
      )}
      <header className="guest-header">
        <Link
          href={`${base}${preview ? '?preview=1' : ''}`}
          className="guest-wordmark"
        >
          {company.id === 'atlas-apartments' ? <AtlasLogo /> : <>
          <span className="guest-logo-mark">
            <Icon name="home" size={23} />
          </span>
          {company.name}
          <span>APARTMENTS & STAYS</span>
          </>}
        </Link>
        <button
          className="guest-menu-button icon-button"
          aria-label="Toggle menu"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          <Icon name={menu ? 'close' : 'menu'} />
        </button>
        <nav className={menu ? 'open' : ''} aria-label="Guest navigation">
          <Link
            href={`${base}${preview ? '?preview=1' : ''}#apartments`}
            onClick={() => setMenu(false)}
          >
            Our apartments
          </Link>
          <Link
            href={`${base}${preview ? '?preview=1' : ''}#about`}
            onClick={() => setMenu(false)}
          >
            The little details
          </Link>
          <a href="#contact" onClick={() => setMenu(false)}>
            Get in touch
          </a>
        </nav>
        <a
          className="button button-primary guest-header-cta"
          href={
            apartment
              ? `/welcome?company=${company.slug}&apartment=${apartment.slug}`
              : '#apartments'
          }
        >
          {apartment ? 'Online check-in' : 'Find your stay'}
          <Icon name="arrow" size={16} />
        </a>
      </header>
      {apartment ? (
        <>
          <div className="guest-breadcrumb">
            <Link href={`${base}${preview ? '?preview=1' : ''}`}>
              {company.name}
            </Link>
            <span>/</span>
            {apartment.name}
            <span className="guest-guide-label">
              <span />
              YOUR GUEST GUIDE
            </span>
          </div>
          <section className="guide-hero">
            <img src={apartment.image} alt={`${apartment.name} living room`} />
            <div className="guide-hero-content">
              <p className="eyebrow">YOUR STAY, MADE SIMPLE.</p>
              <h1>
                Welcome to
                <br />
                {apartment.name}.
              </h1>
              <p>
                <Icon name="pin" size={17} />
                {apartment.address}, {apartment.city}
              </p>
            </div>
            <span className="hero-corner">A little space to feel at home.</span>
          </section>
          <div className="stay-facts">
            <div>
              <Icon name="clock" />
              <span>
                CHECK-IN FROM<strong>{apartment.checkin}</strong>
              </span>
            </div>
            <div>
              <Icon name="key" />
              <span>
                CHECK-OUT BEFORE<strong>{apartment.checkout}</strong>
              </span>
            </div>
            <div>
              <Icon name="users" />
              <span>
                ROOM FOR<strong>{apartment.guests} guests</strong>
              </span>
            </div>
            <div>
              <Icon name="building" />
              <span>
                YOUR VIEW<strong>{apartment.floor} floor</strong>
              </span>
            </div>
          </div>
          <div className="guide-layout">
            <aside className="guide-navigation">
              <p className="eyebrow">MAKE YOURSELF AT HOME</p>
              {(
                [
                  { id: 'arrival', label: 'Your arrival', icon: 'key' },
                  {
                    id: 'essentials',
                    label: 'Apartment essentials',
                    icon: 'home',
                  },
                  {
                    id: 'neighbourhood',
                    label: 'Live like a local',
                    icon: 'coffee',
                  },
                  {
                    id: 'extras',
                    label: 'A little something extra',
                    icon: 'heart',
                  },
                ] as { id: string; label: string; icon: IconName }[]
              ).map((t) => (
                <button
                  className={tab === t.id ? 'active' : ''}
                  key={t.id}
                  onClick={() => setTab(t.id)}
                >
                  <Icon name={t.icon} size={19} />
                  {t.label}
                  <Icon name="arrow" size={15} />
                </button>
              ))}
              <div className="guide-host-card">
                <Icon name="heart" size={24} />
                <h3>
                  A real person,
                  <br />
                  just a message away.
                </h3>
                <p>Your host is here to help you settle in.</p>
                <a href={`mailto:${company.email}`}>
                  Message your host <Icon name="arrow" size={16} />
                </a>
              </div>
            </aside>
            <main className="guide-content">
              {tab === 'arrival' && (
                <>
                  <p className="eyebrow">01 — A SMOOTH ARRIVAL</p>
                  <h2>Your stay starts here.</h2>
                  <p className="guide-intro">
                    A few simple details to help you find your way, settle in,
                    and start enjoying {apartment.city}.
                  </p>
                  <div className="checkin-callout">
                    <span>
                      <Icon name="check" size={22} />
                    </span>
                    <div>
                      <h3>Let’s get you checked in.</h3>
                      <p>
                        Complete your guest registration before arriving.
                        Booking-specific access details are handled through your
                        reservation.
                      </p>
                    </div>
                    <Link
                      href={`/welcome?company=${company.slug}&apartment=${apartment.slug}`}
                      className="button button-primary"
                    >
                      Start check-in <Icon name="arrow" size={16} />
                    </Link>
                  </div>
                  <Instruction
                    number="01"
                    title="Find your way home"
                    icon="pin"
                  >
                    <p>
                      {apartment.address}, {apartment.city}
                    </p>
                    <a
                      className="text-link"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${apartment.address}, ${apartment.city}`)}`}
                    >
                      Open in maps <Icon name="external" size={14} />
                    </a>
                  </Instruction>
                  <Instruction
                    number="02"
                    title="Arrival & key collection"
                    icon="key"
                  >
                    <p>{apartment.arrival}</p>
                  </Instruction>
                  <Instruction
                    number="03"
                    title="Bringing your car?"
                    icon="car"
                  >
                    <p>{apartment.parking}</p>
                  </Instruction>
                  <div className="guide-tip">
                    <Icon name="leaf" size={21} />
                    <p>
                      Take your time. Settle in. Your city adventure can wait
                      until you’ve had that first cup of coffee.
                    </p>
                  </div>
                </>
              )}
              {tab === 'essentials' && (
                <>
                  <p className="eyebrow">02 — THE LITTLE DETAILS</p>
                  <h2>All the comforts of home.</h2>
                  <p className="guide-intro">
                    A few things to know about your apartment.
                  </p>
                  <Instruction number="01" title="Get connected" icon="wifi">
                    <p>
                      You’ll find the Wi-Fi network and password on the welcome
                      card inside the apartment. Ask your host if you need a
                      hand.
                    </p>
                  </Instruction>
                  <Instruction
                    number="02"
                    title="A little consideration goes a long way"
                    icon="heart"
                  >
                    <ul>
                      <li>Please take off your shoes when you come in.</li>
                      <li>Keep the apartment smoke-free.</li>
                      <li>
                        Respect quiet hours after 22:00. Parties are not
                        permitted.
                      </li>
                      <li>
                        Help us save energy by switching off lights when you
                        head out.
                      </li>
                    </ul>
                  </Instruction>
                  <Instruction number="03" title="Until next time" icon="clock">
                    <p>
                      Please check out by {apartment.checkout}. Return your keys
                      as arranged with your host and leave the apartment door
                      closed.
                    </p>
                  </Instruction>
                  <div className="guide-tip">
                    <Icon name="help" />
                    <p>
                      Something isn’t quite right? Contact your host so we can
                      help during your stay.
                    </p>
                  </div>
                </>
              )}
              {tab === 'neighbourhood' && (
                <>
                  <p className="eyebrow">03 — OUTSIDE YOUR DOOR</p>
                  <h2>A little local knowledge.</h2>
                  <p className="guide-intro">
                    Slow mornings, good food, and a fresh perspective. A few
                    starting points for exploring {apartment.city}.
                  </p>
                  <div className="local-grid">
                    {(apartment.city === 'Bratislava'
                      ? [
                          {
                            title: 'Coffee at DOT.',
                            text: 'Coffee, breakfast, and art in the restored Jurkovič heating plant.',
                            image: 'cafe',
                            query: 'DOT Espresso Bar Bratislava',
                          },
                          {
                            title: 'A walk along the Danube',
                            text: 'Find a spot on the riverfront and watch the city go by.',
                            image: 'river',
                            query: 'Eurovea promenade Bratislava',
                          },
                          {
                            title: 'A slower afternoon',
                            text: 'Green spaces and a little room to breathe, close to home.',
                            image: 'park',
                            query: 'Sky Park Bratislava',
                          },
                        ]
                      : [
                          {
                            title: 'Find your morning coffee',
                            text: 'Discover a local café around the corner.',
                            image: 'cafe',
                            query: `cafes ${apartment.city}`,
                          },
                          {
                            title: 'Explore the waterfront',
                            text: 'Take a walk and discover the city at your own pace.',
                            image: 'river',
                            query: `river walk ${apartment.city}`,
                          },
                          {
                            title: 'A slower afternoon',
                            text: 'Find a nearby park for some time outdoors.',
                            image: 'park',
                            query: `parks ${apartment.city}`,
                          },
                        ]
                    ).map((place) => (
                      <a
                        target="_blank"
                        rel="noreferrer"
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.query)}`}
                        className="local-card"
                        key={place.title}
                      >
                        <img src={`/images/${place.image}.webp`} alt="" />
                        <h3>
                          {place.title} <Icon name="external" size={15} />
                        </h3>
                        <p>{place.text}</p>
                      </a>
                    ))}
                  </div>
                  <p className="form-note">
                    Illustrative neighbourhood photos. Map links open the
                    destination or a local search.
                  </p>
                </>
              )}
              {tab === 'extras' && (
                <>
                  <p className="eyebrow">04 — MAKE IT A LITTLE MORE SPECIAL</p>
                  <h2>The finishing touches.</h2>
                  <p className="guide-intro">
                    Planning an early arrival or a special occasion? Ask your
                    host what’s possible. All requests are subject to
                    availability and confirmation.
                  </p>
                  <div className="extras-list">
                    {(
                      [
                        {
                          title: 'A little more time',
                          description:
                            'Ask about early check-in or a later check-out.',
                          icon: 'clock',
                        },
                        {
                          title: 'Flowers for someone special',
                          description:
                            'A thoughtful welcome, waiting when you arrive.',
                          icon: 'leaf',
                        },
                        {
                          title: 'An easy airport arrival',
                          description: 'Ask your host about transfer options.',
                          icon: 'car',
                        },
                      ] as {
                        title: string
                        description: string
                        icon: IconName
                      }[]
                    ).map((extra) => (
                      <div key={extra.title}>
                        <span>
                          <Icon name={extra.icon} size={24} />
                        </span>
                        <div>
                          <h3>{extra.title}</h3>
                          <p>{extra.description}</p>
                        </div>
                        <a
                          className="button button-outline"
                          href={`mailto:${company.email}?subject=${encodeURIComponent(`${apartment.name}: ${extra.title}`)}`}
                        >
                          Ask your host <Icon name="arrow" size={15} />
                        </a>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </main>
          </div>
        </>
      ) : (
        <>
          <section className="landing-hero">
            <img
              src={company.image}
              alt={`A welcoming apartment from ${company.name}`}
            />
            <div className="landing-hero-content">
              <p className="eyebrow">THOUGHTFUL SPACES. MEMORABLE STAYS.</p>
              <h1>{company.headline}</h1>
              <p>
                Your own space. A new perspective.
                <br />A welcome that feels a little more personal.
              </p>
              <a href="#apartments" className="button button-light">
                Find your place <Icon name="arrow" size={17} />
              </a>
            </div>
            <div className="landing-hero-foot">
              <span>
                <Icon name="pin" size={16} />
                {company.city}
              </span>
              <span>Stay a little. Feel at home.</span>
              <a href="#about" aria-label="Discover more">
                <Icon name="arrow" size={22} />
              </a>
            </div>
          </section>
          <section className="landing-intro" id="about">
            <p className="eyebrow">MORE THAN A PLACE TO STAY</p>
            <h2>
              A beautiful space.
              <br />A personal welcome.
            </h2>
            <p>{company.description}</p>
            <div className="landing-values">
              <span>
                <Icon name="key" size={23} />
                Arrive with ease
              </span>
              <span>
                <Icon name="home" size={23} />
                Room to feel at home
              </span>
              <span>
                <Icon name="heart" size={23} />
                Thoughtful little details
              </span>
            </div>
          </section>
          <section className="landing-apartments" id="apartments">
            <div className="section-heading">
              <div>
                <p className="eyebrow">FIND YOUR CORNER OF THE CITY</p>
                <h2>Stay somewhere you’ll love.</h2>
                <p>Different views. The same feeling of home.</p>
              </div>
              <span className="collection-count">
                THE COLLECTION{' '}
                <span>{String(apartments.length).padStart(2, '0')}</span>
              </span>
            </div>
            <div className="guest-collection-filters">
              <label className="search-field">
                <Icon name="search" size={17} />
                <input
                  placeholder="Find an apartment…"
                  aria-label="Find an apartment"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <select
                className="status-select"
                aria-label="Minimum guest capacity"
                value={guestFilter}
                onChange={(e) => setGuestFilter(e.target.value)}
              >
                <option value="all">Any number of guests</option>
                <option value="2">2+ guests</option>
                <option value="4">4+ guests</option>
              </select>
            </div>
            <div className="guest-apartment-grid">
              {apartments.map((a) => (
                <article key={a.id}>
                  <Link href={guidePath(a)} className="guest-apartment-image">
                    <img
                      src={a.image}
                      alt={`${a.name} interior`}
                      loading="lazy"
                    />
                    <span>
                      Explore apartment <Icon name="arrow" size={19} />
                    </span>
                  </Link>
                  <div className="guest-apartment-info">
                    <div>
                      <p className="eyebrow">
                        {a.city} · {a.floor} FLOOR
                      </p>
                      <h3>
                        <Link href={guidePath(a)}>{a.name}</Link>
                      </h3>
                      <p>
                        {a.bedrooms} bedroom{a.bedrooms > 1 ? 's' : ''}{' '}
                        <span>·</span> {a.guests} guests <span>·</span> City
                        living
                      </p>
                    </div>
                    <div className="apartment-price">
                      <small>from</small>
                      <strong>€{a.price}</strong>
                      <small>/ night</small>
                    </div>
                  </div>
                  <Link href={guidePath(a)} className="apartment-guest-link">
                    View apartment & guest guide <Icon name="arrow" size={17} />
                  </Link>
                </article>
              ))}
            </div>
            {!apartments.length && (
              <div className="empty-state">
                <h3>No apartments match just yet.</h3>
                <p>Try another search or contact us for a little help.</p>
              </div>
            )}
          </section>
          <section className="hospitality-note">
            <Icon name="leaf" size={32} />
            <p className="eyebrow">IT’S THE LITTLE THINGS</p>
            <h2>
              A smooth arrival.
              <br />A stay that stays with you.
            </h2>
            <p>
              Clear instructions, a comfortable space, and a real person to turn
              to.
              <br />
              We take care of the details, so you can enjoy being here.
            </p>
            <a href={`mailto:${company.email}`} className="text-link">
              Let’s plan your stay <Icon name="arrow" size={17} />
            </a>
          </section>
        </>
      )}
      <section className="guest-contact" id="contact">
        <div>
          <p className="eyebrow">GOOD STAYS START WITH A HELLO</p>
          <h2>We’re here for your stay.</h2>
          <p>Questions before you arrive? Make yourself heard.</p>
        </div>
        <div>
          <a className="contact-email" href={`mailto:${company.email}`}>
            {company.email}
            <Icon name="arrow" size={24} />
          </a>
          {company.phone && (
            <a href={`tel:${company.phone.replace(/\s/g, '')}`}>
              {company.phone}
            </a>
          )}
          <button
            className="text-link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(company.email)
                setCopyError(false)
                setCopied(true)
              } catch {
                setCopyError(true)
              }
            }}
          >
            <Icon name="copy" size={14} />
            {copyError
              ? 'Please copy the email address above'
              : copied
                ? 'Email copied'
                : 'Copy email address'}
          </button>
        </div>
      </section>
      <footer className="guest-footer">
        <span>
          {company.name}
          <small>{company.city}</small>
        </span>
        <p>A more personal way to stay.</p>
        <span className="powered-by">
          <Brand /> <a href="https://augmentd.eu" target="_blank" rel="noreferrer">by Augmentd Labs</a>
        </span>
      </footer>
    </div>
  )
}
function Instruction({
  number,
  title,
  icon,
  children,
}: {
  number: string
  title: string
  icon: IconName
  children: React.ReactNode
}) {
  return (
    <section className="instruction">
      <span className="instruction-number">{number}</span>
      <div>
        <h3>
          <Icon name={icon} size={21} />
          {title}
        </h3>
        {children}
      </div>
    </section>
  )
}
