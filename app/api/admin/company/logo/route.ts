import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCompany, validateLogo, LOGO_BUCKET, LOGO_SPEC, logoPublicUrl } from '@/lib/branding'

export const runtime = 'nodejs'

async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  if (user.app_metadata?.role !== 'admin') return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  return { user }
}

/** Upload (replace) the company logo. Multipart form with a single `file` field. */
export async function POST(request: Request) {
  const auth = await requireAdmin()
  if ('error' in auth) return auth.error

  const company = await getCompany()
  if (!company.id) {
    return NextResponse.json({ error: 'No company configured. Run database migrations first.' }, { status: 409 })
  }

  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
  }
  if (file.size > LOGO_SPEC.maxBytes) {
    return NextResponse.json({ error: `File is too large. Maximum is ${Math.round(LOGO_SPEC.maxBytes / 1024)} KB.` }, { status: 413 })
  }

  const bytes = new Uint8Array(await file.arrayBuffer())
  // Trust the signature over the browser-reported type for raster files
  const mime = sniffMime(bytes) ?? file.type
  const result = validateLogo(mime, bytes)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 422 })
  }

  const admin = createAdminClient()
  const path = `${company.id}/logo-${Date.now()}.${result.ext}`

  const { error: uploadError } = await admin.storage
    .from(LOGO_BUCKET)
    .upload(path, bytes, { contentType: mime, cacheControl: '31536000', upsert: false })
  if (uploadError) {
    return NextResponse.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 })
  }

  const now = new Date().toISOString()
  const { error: dbError } = await admin
    .from('companies')
    .update({ logo_path: path, logo_updated_at: now })
    .eq('id', company.id)
  if (dbError) {
    await admin.storage.from(LOGO_BUCKET).remove([path])
    return NextResponse.json({ error: 'Failed to save logo' }, { status: 500 })
  }

  if (company.logoPath && company.logoPath !== path) {
    await admin.storage.from(LOGO_BUCKET).remove([company.logoPath])
  }

  return NextResponse.json({
    ok: true,
    logoUrl: logoPublicUrl(path, now),
    width: result.width,
    height: result.height,
  })
}

/** Remove the company logo and fall back to the text name. */
export async function DELETE() {
  const auth = await requireAdmin()
  if ('error' in auth) return auth.error

  const company = await getCompany()
  if (!company.id) {
    return NextResponse.json({ error: 'No company configured' }, { status: 409 })
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('companies')
    .update({ logo_path: null, logo_updated_at: new Date().toISOString() })
    .eq('id', company.id)
  if (error) {
    return NextResponse.json({ error: 'Failed to remove logo' }, { status: 500 })
  }
  if (company.logoPath) {
    await admin.storage.from(LOGO_BUCKET).remove([company.logoPath])
  }
  return NextResponse.json({ ok: true })
}

function sniffMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png'
  if (bytes.length >= 12) {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
    if (riff === 'RIFF' && webp === 'WEBP') return 'image/webp'
  }
  const head = new TextDecoder('utf-8').decode(bytes.slice(0, 512)).trimStart()
  if (head.startsWith('<?xml') || head.startsWith('<svg') || head.startsWith('<!--')) {
    if (/<svg\b/i.test(head)) return 'image/svg+xml'
  }
  return null
}
