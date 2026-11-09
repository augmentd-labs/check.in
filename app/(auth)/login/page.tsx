'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand, Icon } from '@/components/workspace/icon'
export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  function configured() {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setError(
        'Sign-in needs a connected Supabase project. You can explore the design workspace below.',
      )
      return false
    }
    return true
  }
  async function login(e: React.FormEvent) {
    e.preventDefault()
    if (!configured()) return
    setLoading(true)
    setError('')
    try {
      const { error } = await createClient().auth.signInWithPassword({
        email,
        password,
      })
      if (error) {
        setError(error.message)
        return
      }
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('We could not connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  async function google() {
    if (!configured()) return
    setLoading(true)
    setError('')
    try {
      const { error } = await createClient().auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${location.origin}/auth/callback?next=/dashboard`,
        },
      })
      if (error) setError(error.message)
    } catch {
      setError('We could not connect. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div className="login-page">
      <div className="login-photo">
        <img
          src="/images/apartment-3.webp"
          alt="A thoughtful space to call home"
        />
        <Link href="/">
          <Brand light />
        </Link>
        <div>
          <p className="eyebrow">GREAT STAYS START WITH A GOOD WELCOME.</p>
          <h1>
            A little more
            <br />
            personal.
          </h1>
          <p>For the people who make places feel like home.</p>
        </div>
        <span>Thoughtful hospitality. Beautifully connected.</span>
      </div>
      <main>
        <div className="login-form-wrap">
          <p className="eyebrow">YOUR HOSPITALITY WORKSPACE</p>
          <h2>Good to see you again.</h2>
          <p>Sign in to manage your stays and settle back in.</p>
          <form className="entity-form" onSubmit={login}>
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="form-error">
                {error}
              </p>
            )}
            <button
              className="button button-primary"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Signing in…' : 'Sign in'}
              <Icon name="arrow" size={17} />
            </button>
          </form>
          <div className="login-divider">or</div>
          <button
            className="button button-outline"
            disabled={loading}
            onClick={google}
          >
            <Icon name="globe" size={17} />
            Continue with Google
          </button>
          <p className="login-register">
            New here? <Link href="/register">Create an account</Link>
          </p>
          <Link className="login-explore" href="/">
            Explore the design workspace <Icon name="arrow" size={15} />
          </Link>
        </div>
        <footer>
          <Brand />
          <a href="https://augmentd.eu" target="_blank" rel="noreferrer">by Augmentd Labs</a>
        </footer>
      </main>
    </div>
  )
}
