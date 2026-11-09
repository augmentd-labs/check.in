import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

function detectLocale(request: NextRequest): 'en' | 'sk' {
  // Honour an existing cookie first
  if (request.cookies.get('locale')?.value === 'sk') return 'sk'
  if (request.cookies.get('locale')?.value === 'en') return 'en'
  // Fall back to the browser's Accept-Language header
  const accept = request.headers.get('accept-language') ?? ''
  return accept.toLowerCase().startsWith('sk') ? 'sk' : 'en'
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  // Company pages contain public guide content only. Keep the visual workspace
  // usable without Supabase; the existing reservation/admin routes stay protected.
  if (
    pathname === '/' ||
    pathname.startsWith('/check-in/') ||
    pathname.startsWith('/apartments/') ||
    pathname.startsWith('/images/')
  ) {
    return NextResponse.next({ request })
  }
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    if (pathname.startsWith('/admin'))
      return NextResponse.redirect(new URL('/', request.url))
    return NextResponse.next({ request })
  }
  let supabaseResponse = NextResponse.next({ request })

  // Set locale cookie on first visit so server components can read it
  if (!request.cookies.get('locale')) {
    const locale = detectLocale(request)
    supabaseResponse.cookies.set('locale', locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    })
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(
          cookiesToSet: {
            name: string
            value: string
            options: CookieOptions
          }[],
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Force password change for accounts with the must_change_password flag
  if (user?.app_metadata?.must_change_password) {
    if (
      pathname !== '/change-password' &&
      !pathname.startsWith('/api/change-password') &&
      !pathname.startsWith('/auth/') &&
      !pathname.startsWith('/api/auth/')
    ) {
      return NextResponse.redirect(new URL('/change-password', request.url))
    }
  }

  // /welcome is public — guests arrive here before creating an account
  if (pathname === '/welcome') {
    return supabaseResponse
  }

  // Protect portal routes
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/profile') ||
    pathname.startsWith('/bookings') ||
    pathname.startsWith('/guests') ||
    pathname.startsWith('/claim')
  ) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    const role = user.app_metadata?.role
    if (role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/webhooks|api/cron).*)',
  ],
}
