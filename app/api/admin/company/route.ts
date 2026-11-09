import { NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCompany } from '@/lib/branding'

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  website: z.string().trim().url().max(200).nullable().or(z.literal('').transform(() => null)),
  support_email: z.string().trim().email().max(120).nullable().or(z.literal('').transform(() => null)),
  support_phone: z.string().trim().max(40).nullable().or(z.literal('').transform(() => null)),
})

async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  if (user.app_metadata?.role !== 'admin') return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  return { user }
}

export async function GET() {
  const auth = await requireAdmin()
  if ('error' in auth) return auth.error
  return NextResponse.json(await getCompany())
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin()
  if ('error' in auth) return auth.error

  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })
  }

  const company = await getCompany()
  if (!company.id) {
    return NextResponse.json({ error: 'No company configured. Run database migrations first.' }, { status: 409 })
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('companies')
    .update(parsed.data)
    .eq('id', company.id)

  if (error) {
    return NextResponse.json({ error: 'Failed to save company' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
