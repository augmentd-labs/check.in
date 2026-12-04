'use client'
import { AtlasLogo } from '@/components/brand/atlas-logo'
import Link from 'next/link'
import { useState, type CSSProperties } from 'react'
import { useWorkspace } from '@/lib/workspace/store'
import { companyPath, apartmentPath } from '@/lib/workspace/data'
import { Brand, Icon } from './icon'
export function WelcomeFrame({
  companySlug,
  apartmentSlug,
  children,
}: {
  companySlug?: string
  apartmentSlug?: string
  children?: React.ReactNode
}) {
  const data = useWorkspace()
  const company =
    data.companies.find((c) => c.slug === companySlug) || data.companies[0]
  const apartment = data.apartments.find(
    (a) => a.companyId === company.id && a.slug === apartmentSlug,
  )
  return (
    <div
      className="welcome-page"
      style={{ '--brand-accent': company.color } as CSSProperties}
    >
      <header>
        <Link
          href={
            apartment ? apartmentPath(company, apartment) : companyPath(company)
          }
          className="guest-wordmark"
        >
          {company.id === 'atlas-apartments' ? <AtlasLogo /> : <>
          <span className="guest-logo-mark">
            <Icon name="home" size={23} />
          </span>
          {company.name}
          <span>YOUR STAY, MADE SIMPLE</span>
          </>}
        </Link>
        <span className="powered-by">
          <Brand /> <a href="https://augmentd.eu" target="_blank" rel="noreferrer">by Augmentd Labs</a>
        </span>
      </header>
      <div className="welcome-layout">
        <aside>
          <img
            src={apartment?.image || company.image}
            alt="Your home away from home"
          />
          <div>
            <p className="eyebrow">A LITTLE CLOSER TO FEELING AT HOME.</p>
            <h1>
              Let’s make
              <br />
              your arrival
              <br />a little easier.
            </h1>
            <p>
              {apartment?.name || company.name}
              <br />
              {company.city}
            </p>
          </div>
        </aside>
        <main className="welcome-flow">
          <div className="welcome-flow-heading">
            <p className="eyebrow">BEFORE YOU ARRIVE</p>
            <h2>A warm welcome awaits.</h2>
            <p>A few details now. More time to enjoy your stay later.</p>
          </div>
          {children || <RegistrationPreview />}
          <p className="welcome-support">
            <Icon name="help" size={16} />
            Need a hand?{' '}
            <a href={`mailto:${company.email}`}>Your host is here to help.</a>
          </p>
        </main>
      </div>
    </div>
  )
}
function RegistrationPreview() {
  const [step, setStep] = useState(0)
  return (
    <div className="registration-preview">
      <div className="registration-steps">
        <span className={step === 0 ? 'active' : ''}>
          01 <b>Your booking</b>
        </span>
        <span className={step === 1 ? 'active' : ''}>
          02 <b>The next step</b>
        </span>
      </div>
      {step === 0 ? (
        <form
          className="entity-form"
          onSubmit={(e) => {
            e.preventDefault()
            setStep(1)
          }}
        >
          <h3>Find your reservation.</h3>
          <p>
            Use the booking number from your confirmation and the surname used
            for your reservation.
          </p>
          <label>
            Booking reference
            <input placeholder="e.g. 1234567890" required autoComplete="off" />
          </label>
          <label>
            Last name
            <input
              placeholder="As it appears on your booking"
              required
              autoComplete="off"
            />
          </label>
          <div className="preview-notice">
            <Icon name="leaf" size={19} />
            <p>
              This is a design preview. Use example details; no booking is
              verified and nothing is submitted.
            </p>
          </div>
          <button className="button button-primary" type="submit">
            Preview next step <Icon name="arrow" size={16} />
          </button>
        </form>
      ) : (
        <div className="registration-next">
          <span>
            <Icon name="check" size={25} />
          </span>
          <h3>A simpler start to your stay.</h3>
          <p>
            In the connected booking app, this is where you’ll verify your
            reservation, add guest details, and complete registration.
          </p>
          <p>
            This preview has not verified or registered a booking. Connect
            Supabase to use the existing check-in flow.
          </p>
          <button className="button button-outline" onClick={() => setStep(0)}>
            Back to booking preview
          </button>
        </div>
      )}
    </div>
  )
}
