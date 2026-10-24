'use client'

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CompanyBranding } from '@/lib/branding/types'
import { Wordmark } from '@/components/brand/wordmark'

export function CompanyForm({
  company,
  accept,
  spec,
  maxBytes,
}: {
  company: CompanyBranding
  accept: string
  spec: string[]
  maxBytes: number
}) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(company.name)
  const [website, setWebsite] = useState(company.website ?? '')
  const [supportEmail, setSupportEmail] = useState(company.supportEmail ?? '')
  const [supportPhone, setSupportPhone] = useState(company.supportPhone ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [logoUrl, setLogoUrl] = useState<string | null>(company.logoUrl)
  const [preview, setPreview] = useState<string | null>(null)
  const [pendingFile, setPendingFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [logoInfo, setLogoInfo] = useState<string | null>(null)

  const disabled = !company.id

  async function saveDetails(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)
    const res = await fetch('/api/admin/company', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, website, support_email: supportEmail, support_phone: supportPhone }),
    })
    const body = await res.json().catch(() => ({}))
    setSaving(false)
    if (!res.ok) {
      setError(body.error ?? 'Failed to save')
      return
    }
    setSaved(true)
    router.refresh()
  }

  function pickFile(file: File | null) {
    setLogoError(null)
    setLogoInfo(null)
    if (!file) {
      setPendingFile(null)
      setPreview(null)
      return
    }
    if (file.size > maxBytes) {
      setLogoError(`File is too large (${Math.round(file.size / 1024)} KB). Maximum is ${Math.round(maxBytes / 1024)} KB.`)
      return
    }
    setPendingFile(file)
    const url = URL.createObjectURL(file)
    setPreview(url)
    const img = new Image()
    img.onload = () => setLogoInfo(`${img.naturalWidth} × ${img.naturalHeight} px · ${(img.naturalWidth / img.naturalHeight).toFixed(2)}:1`)
    img.src = url
  }

  async function uploadLogo() {
    if (!pendingFile) return
    setUploading(true)
    setLogoError(null)
    const form = new FormData()
    form.append('file', pendingFile)
    const res = await fetch('/api/admin/company/logo', { method: 'POST', body: form })
    const body = await res.json().catch(() => ({}))
    setUploading(false)
    if (!res.ok) {
      setLogoError(body.error ?? 'Upload failed')
      return
    }
    setLogoUrl(body.logoUrl)
    setPendingFile(null)
    setPreview(null)
    setLogoInfo(`Uploaded · ${body.width} × ${body.height} px`)
    if (fileRef.current) fileRef.current.value = ''
    router.refresh()
  }

  async function removeLogo() {
    setUploading(true)
    setLogoError(null)
    const res = await fetch('/api/admin/company/logo', { method: 'DELETE' })
    const body = await res.json().catch(() => ({}))
    setUploading(false)
    if (!res.ok) {
      setLogoError(body.error ?? 'Failed to remove logo')
      return
    }
    setLogoUrl(null)
    setLogoInfo(null)
    router.refresh()
  }

  const shown = preview ?? logoUrl

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Details */}
      <form onSubmit={saveDetails} className="card p-6 lg:col-span-3 space-y-5">
        <div>
          <h2 className="text-lg">Company details</h2>
          <p className="hint mt-1">Shown as the operator name across the portal.</p>
        </div>

        <div>
          <label className="label" htmlFor="company-name">Company name</label>
          <input id="company-name" className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={80} disabled={disabled} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="company-website">Website</label>
            <input id="company-website" className="input" type="url" placeholder="https://" value={website} onChange={(e) => setWebsite(e.target.value)} disabled={disabled} />
          </div>
          <div>
            <label className="label" htmlFor="company-phone">Support phone</label>
            <input id="company-phone" className="input" type="tel" placeholder="+421 …" value={supportPhone} onChange={(e) => setSupportPhone(e.target.value)} disabled={disabled} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="company-email">Support e-mail</label>
            <input id="company-email" className="input" type="email" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} disabled={disabled} />
          </div>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        {saved && !error && <p className="text-sm text-positive">Saved.</p>}

        <div className="flex items-center gap-3 pt-2">
          <button type="submit" className="btn-primary" disabled={saving || disabled}>
            {saving ? 'Saving…' : 'Save details'}
          </button>
        </div>
      </form>

      {/* Logo */}
      <div className="card p-6 lg:col-span-2 space-y-5">
        <div>
          <h2 className="text-lg">Logo</h2>
          <p className="hint mt-1">One landscape logo per company, used on light surfaces.</p>
        </div>

        {/* Live preview in a sidebar-like header */}
        <div className="rounded-lg border border-line bg-paper-sunken p-4">
          <p className="eyebrow mb-3">Preview</p>
          <div className="flex items-center justify-between gap-3 rounded-lg bg-paper border border-line px-4 py-3">
            {shown ? (
              <img src={shown} alt={name} style={{ height: 32, maxWidth: 160 }} className="object-contain object-left" />
            ) : (
              <span className="font-display font-semibold tracking-tight text-ink truncate" style={{ fontSize: 19 }}>{name || 'Company name'}</span>
            )}
            <Wordmark size="sm" />
          </div>
          {logoInfo && <p className="hint mt-2">{logoInfo}</p>}
        </div>

        <ul className="space-y-1.5">
          {spec.map((line) => (
            <li key={line} className="flex items-start gap-2 text-xs text-stone">
              <span className="mt-1.5 w-1 h-1 rounded-full bg-tan shrink-0" />
              {line}
            </li>
          ))}
        </ul>

        <input
          ref={fileRef}
          type="file"
          accept={accept}
          disabled={disabled || uploading}
          onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-stone file:mr-3 file:btn-secondary file:py-1.5 file:px-4 file:text-xs"
        />

        {logoError && <p className="text-sm text-danger">{logoError}</p>}

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-primary" onClick={uploadLogo} disabled={!pendingFile || uploading || disabled}>
            {uploading ? 'Uploading…' : 'Upload logo'}
          </button>
          {pendingFile && (
            <button type="button" className="btn-ghost" onClick={() => { pickFile(null); if (fileRef.current) fileRef.current.value = '' }} disabled={uploading}>
              Cancel
            </button>
          )}
          {logoUrl && !pendingFile && (
            <button type="button" className="btn-ghost text-danger" onClick={removeLogo} disabled={uploading || disabled}>
              Remove logo
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
