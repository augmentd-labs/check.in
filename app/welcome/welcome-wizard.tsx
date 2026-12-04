'use client'

import { BillingFields, CountryPicker, emptyBilling, billingLabels, type BillingForm } from '@/components/workspace/billing-fields'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import type { Dictionary, Locale } from '@/lib/i18n/client'

// ─── Types ────────────────────────────────────────────────────────────────────

type Step = 'find' | 'verify' | 'account' | 'details' | 'guests' | 'review' | 'done' | 'pending'

interface VerifiedReservation {
  reservationId: string
  platform: string
  checkIn: string
  checkOut: string
  adults: number
  children: number
  propertyName: string | null
  propertyCity: string | null
  phoneStatus: 'verified' | 'unverified' | 'collected'
  collectedPhone: string
}

interface GuestForm {
  billing: BillingForm
  firstName: string
  lastName: string
  dateOfBirth: string
  nationality: string
  phone: string
  addressStreet: string
  addressCity: string
  addressPostalCode: string
  addressCountry: string
  idType: 'passport' | 'national_id'
  idNumber: string
}

interface ExistingProfile {
  firstName: string | null
  lastName: string | null
  phone: string | null
  addressStreet: string | null
  addressCity: string | null
  addressPostalCode: string | null
  addressCountry: string | null
  idType: string | null
}

type W = Dictionary['welcome']

// ─── Shared UI helpers ────────────────────────────────────────────────────────

const STEPS: Step[] = ['find', 'verify', 'account', 'details', 'guests', 'review']

function StepIndicator({ current, steps }: { current: Step; steps: string[] }) {
  const idx = STEPS.indexOf(current)
  if (idx === -1) return null
  return (
    <div className="flex items-center gap-1 mb-8 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1">
      {steps.map((label, i) => (
        <div key={label} className="flex items-center gap-1 shrink-0">
          <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-semibold ${
            i < idx ? 'bg-ink text-white' :
            i === idx ? 'bg-ink text-white ring-2 ring-tan/30' :
            'bg-line text-stone'
          }`}>
            {i < idx
              ? <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              : i + 1}
          </div>
          <span className={`text-xs hidden sm:block whitespace-nowrap ${i === idx ? 'text-tan-deep font-medium' : 'text-stone-light'}`}>{label}</span>
          {i < steps.length - 1 && <div className="w-4 h-px bg-line mx-0.5" />}
        </div>
      ))}
    </div>
  )
}

function ErrorBox({ message }: { message: string }) {
  return (
    <div className="mb-4 rounded-lg bg-danger-wash border border-danger/30 px-4 py-3 text-sm text-danger">
      {message}
    </div>
  )
}

function InputField({ label, id, type = 'text', value, onChange, required, placeholder, autoComplete, hint }: {
  label: string; id: string; type?: string; value: string
  onChange: (v: string) => void; required?: boolean; placeholder?: string
  autoComplete?: string; hint?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink-soft mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)}
        required={required} placeholder={placeholder} autoComplete={autoComplete}
        className="w-full rounded-lg border border-line-strong px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tan/40 focus:border-tan"
      />
      {hint && <p className="mt-1 text-xs text-stone-light">{hint}</p>}
    </div>
  )
}

function SelectField({ label, id, value, onChange, required, children }: {
  label: string; id: string; value: string; onChange: (v: string) => void
  required?: boolean; children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-ink-soft mb-1">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <select
        id={id} value={value} onChange={(e) => onChange(e.target.value)} required={required}
        className="w-full rounded-lg border border-line-strong px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-tan/40 focus:border-tan bg-white"
      >
        {children}
      </select>
    </div>
  )
}

function ReservationBanner({ res, w }: { res: VerifiedReservation; w: W }) {
  const adultLabel = res.adults !== 1 ? w.adults : w.adult
  const childLabel = res.children !== 1 ? w.children : w.child
  return (
    <div className="bg-tan-wash border border-tan/40 rounded-lg px-4 py-3 mb-6 text-sm">
      <p className="font-semibold text-ink">{res.propertyName ?? w.yourAccommodation}</p>
      {res.propertyCity && <p className="text-tan-deep text-xs">{res.propertyCity}</p>}
      <p className="text-tan-deep mt-1">
        {format(new Date(res.checkIn), 'dd MMM yyyy')} &rarr; {format(new Date(res.checkOut), 'dd MMM yyyy')}
        &nbsp;&middot;&nbsp;{res.adults} {adultLabel}
        {res.children > 0 ? `, ${res.children} ${childLabel}` : ''}
      </p>
    </div>
  )
}

// ─── Step 1: Find booking ─────────────────────────────────────────────────────

function FindStep({ w, onFound }: { w: W; onFound: (bookingNumber: string) => void }) {
  const [bookingNumber, setBookingNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    if (!bookingNumber.trim()) {
      setError(w.find.emptyError)
      setLoading(false)
      return
    }
    onFound(bookingNumber.trim())
    setLoading(false)
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink mb-1">{w.find.title}</h2>
      <p className="text-sm text-stone mb-1">{w.find.description}</p>
      <p className="text-sm text-stone-light mb-6">{w.find.hint}</p>
      {error && <ErrorBox message={error} />}
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label={w.find.bookingNumberLabel} id="bookingNumber" value={bookingNumber}
          onChange={setBookingNumber} required placeholder={w.find.placeholder}
          autoComplete="off"
        />
        <button type="submit" disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? w.find.lookingUp : w.find.continue}
        </button>
      </form>
    </div>
  )
}

// ─── Step 2: Verify identity ──────────────────────────────────────────────────

function VerifyStep({ w, bookingNumber, onVerified, onBack }: {
  w: W
  bookingNumber: string
  onVerified: (res: VerifiedReservation) => void
  onBack: () => void
}) {
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const res = await fetch('/api/checkin/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        platformReservationId: bookingNumber,
        lastName: lastName.trim(),
        phone: phone.trim(),
      }),
    })

    setLoading(false)

    if (!res.ok) {
      const body = await res.json().catch(() => ({})) as { error?: string }
      if (body.error === 'already_checked_in') {
        setError(w.verify.alreadyCheckedIn)
      } else if (body.error === 'already_submitted') {
        setError(w.verify.alreadySubmitted)
      } else {
        setError(body.error ?? w.verify.verificationFailed)
      }
      return
    }

    const data = await res.json() as VerifiedReservation
    onVerified(data)
  }

  return (
    <div>
      <h2 className="text-xl font-semibold text-ink mb-1">{w.verify.title}</h2>
      <p className="text-sm text-stone mb-2">
        {w.verify.bookingPrefix} <span className="font-mono font-medium text-ink-soft">{bookingNumber}</span>
      </p>
      <p className="text-sm text-stone mb-6">{w.verify.description}</p>
      {error && <ErrorBox message={error} />}
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label={w.verify.lastNameLabel} id="lastName" value={lastName}
          onChange={setLastName} required autoComplete="family-name"
          placeholder={w.verify.lastNamePlaceholder}
        />
        <InputField
          label={w.verify.phoneLabel} id="phone" type="tel" value={phone}
          onChange={setPhone} required autoComplete="tel"
          placeholder={w.verify.phonePlaceholder}
          hint={w.verify.phoneHint}
        />
        <button type="submit" disabled={loading}
          className="btn-primary w-full"
        >
          {loading ? w.verify.verifying : w.verify.verifyButton}
        </button>
        <button type="button" onClick={onBack}
          className="w-full py-2 text-sm text-stone hover:text-ink"
        >
          {w.verify.backButton}
        </button>
      </form>
    </div>
  )
}

// ─── Step 3: Account ──────────────────────────────────────────────────────────

function AccountStep({ w, reservation, onDone }: {
  w: W
  reservation: VerifiedReservation
  onDone: () => void
}) {
  const supabase = createClient()
  const [mode, setMode] = useState<'register' | 'login'>('register')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function authenticate(e: React.FormEvent, register: boolean) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const { data, error: authError } = register
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password })
      if (authError) throw authError
      if (!data.session) {
        setMode('login')
        setError(w.account.confirmEmail)
        return
      }
      const response = await fetch('/api/checkin/link-reservation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservationId: reservation.reservationId }),
      })
      if (!response.ok) {
        const body = await response.json().catch(() => ({}))
        throw new Error(response.status === 401 ? w.account.sessionExpired : body.error || w.account.linkFailed)
      }
      onDone()
    } catch (error) {
      setError(error instanceof Error ? error.message : w.account.linkFailed)
    } finally {
      setLoading(false)
    }
  }

  const a = w.account
  return (
    <div>
      <ReservationBanner res={reservation} w={w} />
      <h2 className="text-xl font-semibold text-ink mb-1">
        {mode === 'register' ? a.registerTitle : a.loginTitle}
      </h2>
      <p className="text-sm text-stone mb-6">
        {mode === 'register' ? a.registerDescription : a.loginDescription}
      </p>
      {error && <ErrorBox message={error} />}
      <form onSubmit={(e) => authenticate(e, mode === 'register')} className="space-y-4">
        <InputField label={a.emailLabel} id="email" type="email" value={email}
          onChange={setEmail} required autoComplete="email" />
        <InputField label={a.passwordLabel} id="password" type="password" value={password}
          onChange={setPassword} required
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          placeholder={mode === 'register' ? a.passwordPlaceholder : ''} />
        <button type="submit" disabled={loading}
          className="btn-primary w-full"
        >
          {loading
            ? (mode === 'register' ? a.creatingAccount : a.signingIn)
            : (mode === 'register' ? a.registerButton : a.loginButton)}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-stone">
        {mode === 'register' ? (
          <>{a.haveAccount}{' '}
            <button onClick={() => setMode('login')} className="text-tan-deep hover:underline font-medium">{a.signInLink}</button></>
        ) : (
          <>{a.noAccount}{' '}
            <button onClick={() => setMode('register')} className="text-tan-deep hover:underline font-medium">{a.createOne}</button></>
        )}
      </p>
    </div>
  )
}

// ─── Step 4: Guest details ────────────────────────────────────────────────────

function DetailsStep({ w, form, onChange, onNext, locale }: {
  w: W
  form: GuestForm
  onChange: (f: Partial<GuestForm>) => void
  onNext: () => void
  locale: Locale
}) {
  const d = w.details
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink mb-1">{d.title}</h2>
      <p className="text-sm text-stone mb-6">{d.description}</p>
      <form onSubmit={(e) => { e.preventDefault(); onNext() }} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <InputField label={d.firstName} id="firstName" value={form.firstName}
            onChange={(v) => onChange({ firstName: v })} required autoComplete="given-name" />
          <InputField label={d.lastName} id="lastName" value={form.lastName}
            onChange={(v) => onChange({ lastName: v })} required autoComplete="family-name" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <InputField label={d.dateOfBirth} id="dob" type="date" value={form.dateOfBirth}
            onChange={(v) => onChange({ dateOfBirth: v })} required autoComplete="bday" />
          <InputField label={d.nationality} id="nationality" value={form.nationality}
            onChange={(v) => onChange({ nationality: v.toUpperCase() })} required
            placeholder={d.nationalityPlaceholder} hint={d.nationalityHint} />
        </div>
        <InputField label={d.phone} id="phone" type="tel" value={form.phone}
          onChange={(v) => onChange({ phone: v })} required autoComplete="tel" />

        <div className="border-t border-line pt-4">
          <p className="text-sm font-medium text-ink-soft mb-3">{d.homeAddress}</p>
          <div className="space-y-3">
            <InputField label={d.street} id="street" value={form.addressStreet}
              onChange={(v) => onChange({ addressStreet: v })} required autoComplete="street-address" />
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <InputField label={d.city} id="city" value={form.addressCity}
                  onChange={(v) => onChange({ addressCity: v })} required autoComplete="address-level2" />
              </div>
              <InputField label={d.postalCode} id="postal" value={form.addressPostalCode}
                onChange={(v) => onChange({ addressPostalCode: v })} autoComplete="postal-code" />
            </div>
            <CountryPicker label={d.country} id="country" value={form.addressCountry} locale={locale} onChange={addressCountry=>onChange({addressCountry})}/>
          </div>
        </div>

        <div className="border-t border-line pt-4">
          <p className="text-sm font-medium text-ink-soft mb-3">{d.identityDocument}</p>
          <div className="space-y-3">
            <SelectField label={d.documentType} id="idType" value={form.idType}
              onChange={(v) => onChange({ idType: v as 'passport' | 'national_id' })} required>
              <option value="passport">{d.passport}</option>
              <option value="national_id">{d.nationalId}</option>
            </SelectField>
            <InputField label={d.documentNumber} id="idNumber" value={form.idNumber}
              onChange={(v) => onChange({ idNumber: v })} required
              placeholder={d.documentNumberPlaceholder} />
          </div>
        </div>

        <BillingFields value={form.billing} locale={locale} onChange={billing=>onChange({billing})}/>

        <button type="submit"
          className="btn-primary w-full"
        >
          {d.continue}
        </button>
      </form>
    </div>
  )
}

// ─── Step 5: Additional guests ────────────────────────────────────────────────

function GuestsStep({ w, reservation, onNext }: { w: W; reservation: VerifiedReservation; onNext: () => void }) {
  const g = w.guests
  const total = reservation.adults + reservation.children
  const extra = Math.max(0, total - 1)
  const desc = (total === 1 ? g.descriptionSingular : g.descriptionPlural).replace('{total}', String(total))
  const descExtra = (extra === 1 ? g.descriptionExtraSingular : g.descriptionExtraPlural).replace('{extra}', String(extra))
  return (
    <div>
      <h2 className="text-xl font-semibold text-ink mb-1">{g.title}</h2>
      <p className="text-sm text-stone mb-6">
        {desc}
        {extra > 0 ? descExtra : ''}
      </p>
      {extra > 0 && (
        <div className="mb-6 rounded-lg border border-dashed border-line-strong bg-paper-sunken px-4 py-6 text-center text-sm text-stone">
          <p className="font-medium text-ink-soft mb-1">{g.addLaterTitle}</p>
          <p>{g.addLaterHint}</p>
        </div>
      )}
      <button onClick={onNext}
        className="btn-primary w-full"
      >
        {g.continue}
      </button>
    </div>
  )
}

// ─── Step 6: Review + GDPR + submit ──────────────────────────────────────────

function ReviewStep({ w, reservation, form, onSuccess, onAuthRequired, onBack, locale }: {
  w: W
  reservation: VerifiedReservation
  form: GuestForm
  locale: Locale
  onBack: () => void
  onAuthRequired: () => void
  onSuccess: (autoAccepted: boolean) => void
}) {
  const r = w.review
  const [gdpr, setGdpr] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!gdpr) return
    setLoading(true)
    setError(null)

    const res = await fetch('/api/checkin/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reservationId: reservation.reservationId,
        firstName: form.firstName,
        lastName: form.lastName,
        dateOfBirth: form.dateOfBirth,
        nationality: form.nationality,
        addressStreet: form.addressStreet,
        addressCity: form.addressCity,
        addressPostalCode: form.addressPostalCode,
        addressCountry: form.addressCountry,
        idType: form.idType,
        idNumber: form.idNumber,
        phone: form.phone,
        gdprConsent: true,
        billing: {...form.billing, guestNames: form.billing.guestNamesText.split('\n').map(n=>n.trim()).filter(Boolean)},
      }),
    })

    setLoading(false)
    if (res.status === 401) { onAuthRequired(); return }
    if (!res.ok) {
      const body = await res.json().catch(() => ({})) as { error?: string }
      setError(body.error ?? r.submissionFailed)
      return
    }
    const body = await res.json() as { autoAccepted: boolean }
    onSuccess(body.autoAccepted)
  }

  const summaryRows: [string, string][] = [
    [r.name, `${form.firstName} ${form.lastName}`],
    [r.dateOfBirth, form.dateOfBirth],
    [r.nationality, form.nationality],
    [r.phone, form.phone],
    [r.address, [form.addressStreet, form.addressCity, form.addressPostalCode, form.addressCountry].filter(Boolean).join(', ')],
    [r.idType, form.idType === 'passport' ? r.idTypePassport : r.idTypeNationalId],
    [r.idNumber, '••••' + form.idNumber.slice(-4)],
  ]

  return (
    <div>
      <ReservationBanner res={reservation} w={w} />
      <h2 className="text-xl font-semibold text-ink mb-1">{r.title}</h2>
      <p className="text-sm text-stone mb-4">{r.description}</p>

      <div className="rounded-lg border border-line overflow-hidden mb-6">
        {summaryRows.map(([label, value]) => (
          <div key={label} className="flex py-2.5 px-4 even:bg-paper-sunken text-sm">
            <span className="w-32 text-stone shrink-0">{label}</span>
            <span className="text-ink font-medium">{value}</span>
          </div>
        ))}
      </div>

      {error && <ErrorBox message={error} />}

      <section className="billing-review"><h3>{billingLabels[locale].title}</h3><p>{form.firstName} {form.lastName} · {locale === 'sk' ? 'E-mail vášho účtu' : 'Your account email'}</p>{form.billing.business && <dl>{(['company','contactName','vat','companyId','street','city','postalCode','country'] as const).map(key=><div key={key}><dt>{billingLabels[locale][key]}</dt><dd>{form.billing[key]}</dd></div>)}</dl>}{form.billing.includeGuestNames&&<><h4>{billingLabels[locale].guestNamesText}</h4><p className="whitespace-pre-line">{form.billing.guestNamesText}</p></>}<button type="button" className="text-link" onClick={onBack}>{locale==='sk'?'Upraviť údaje':'Edit details'}</button></section>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={gdpr} onChange={(e) => setGdpr(e.target.checked)} required
            className="mt-0.5 rounded border-line-strong text-tan-deep focus:ring-tan/40" />
          <span className="text-sm text-ink-soft">{r.gdprConsent}</span>
        </label>
        <button type="submit" disabled={!gdpr || loading}
          className="btn-primary w-full"
        >
          {loading ? r.submitting : r.submit}
        </button>
      </form>
    </div>
  )
}

// ─── Main wizard ──────────────────────────────────────────────────────────────

export default function WelcomeWizard({
  isLoggedIn,
  existingProfile,
  dict,
  locale,
}: {
  isLoggedIn: boolean
  existingProfile: ExistingProfile | null
  dict: Dictionary
  locale: Locale
}) {
  const router = useRouter()
  const w = dict.welcome
  const [step, setStep] = useState<Step>('find')
  const [bookingNumber, setBookingNumber] = useState('')
  const [reservation, setReservation] = useState<VerifiedReservation | null>(null)

  const [form, setForm] = useState<GuestForm>({
    billing: {...emptyBilling},
    firstName: existingProfile?.firstName ?? '',
    lastName: existingProfile?.lastName ?? '',
    dateOfBirth: '',
    nationality: existingProfile?.addressCountry ?? '',
    phone: existingProfile?.phone ?? '',
    addressStreet: existingProfile?.addressStreet ?? '',
    addressCity: existingProfile?.addressCity ?? '',
    addressPostalCode: existingProfile?.addressPostalCode ?? '',
    addressCountry: existingProfile?.addressCountry ?? '',
    idType: (existingProfile?.idType as 'passport' | 'national_id') ?? 'passport',
    idNumber: '',
  })

  function updateForm(partial: Partial<GuestForm>) {
    setForm((prev) => ({ ...prev, ...partial }))
  }

  async function handleVerified(res: VerifiedReservation) {
    setReservation(res)
    updateForm({ phone: res.collectedPhone })
    if (isLoggedIn) {
      try {
        const response = await fetch('/api/checkin/link-reservation', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reservationId: res.reservationId }),
        })
        if (response.ok) { setStep('details'); return }
      } catch { /* Let the guest sign in again without discarding details. */ }
    }
    setStep('account')
  }

  if (step === 'done') {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-positive-wash flex items-center justify-center mb-4">
          <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-ink mb-2">{w.done.title}</h1>
        <p className="text-stone text-sm mb-2">{w.done.description}</p>
        <p className="text-stone-light text-sm mb-6"><strong>{w.done.accessCodeNote}</strong></p>
        <button onClick={() => router.push('/dashboard')}
          className="btn-primary"
        >
          {w.done.goToBookings}
        </button>
      </div>
    )
  }

  if (step === 'pending') {
    return (
      <div className="card p-8 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mb-4">
          <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h1 className="text-xl font-semibold text-ink mb-2">{w.pending.title}</h1>
        <p className="text-stone text-sm mb-2">{w.pending.description}</p>
        <button onClick={() => router.push('/dashboard')}
          className="btn-primary mt-4 "
        >
          {w.pending.goToBookings}
        </button>
      </div>
    )
  }

  return (
    <div className="card p-6 sm:p-8">
      <StepIndicator current={step} steps={w.steps} />

      {step === 'find' && (
        <FindStep w={w} onFound={(num) => { setBookingNumber(num); setStep('verify') }} />
      )}

      {step === 'verify' && (
        <VerifyStep
          w={w}
          bookingNumber={bookingNumber}
          onVerified={handleVerified}
          onBack={() => setStep('find')}
        />
      )}

      {step === 'account' && reservation && (
        <AccountStep w={w} reservation={reservation} onDone={() => setStep('details')} />
      )}

      {step === 'details' && reservation && (
        <>
          <ReservationBanner res={reservation} w={w} />
          <DetailsStep locale={locale} w={w} form={form} onChange={updateForm} onNext={() => setStep('guests')} />
        </>
      )}

      {step === 'guests' && reservation && (
        <>
          <ReservationBanner res={reservation} w={w} />
          <GuestsStep w={w} reservation={reservation} onNext={() => setStep('review')} />
        </>
      )}

      {step === 'review' && reservation && (
        <ReviewStep
          w={w}
          reservation={reservation}
          form={form}
          locale={locale}
          onBack={() => setStep('details')}
          onAuthRequired={() => setStep('account')}
          onSuccess={(autoAccepted) => setStep(autoAccepted ? 'done' : 'pending')}
        />
      )}
    </div>
  )
}
