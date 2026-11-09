'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand, Icon } from '@/components/workspace/icon'
export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function register(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setError(
        'Account creation needs a connected Supabase project. You can explore the design workspace below.',
      )
      return
    }
    setLoading(true)
    try {
      const { error } = await createClient().auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${location.origin}/auth/callback?next=/profile`,
        },
      })
      if (error) {
        setError(error.message)
        return
      }
      router.push('/profile')
      router.refresh()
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
          src="/images/apartment-1.webp"
          alt="A place to make yourself at home"
        />
        <Link href="/">
          <Brand light />
        </Link>
        <div>
          <p className="eyebrow">A MORE PERSONAL WAY TO STAY.</p>
          <h1>
            Make yourself
            <br />
            at home.
          </h1>
          <p>Your reservations, your details, a simpler arrival.</p>
        </div>
        <span>Thoughtful hospitality. Beautifully connected.</span>
      </div>
      <main>
        <div className="login-form-wrap">
          <p className="eyebrow">YOUR STAY STARTS HERE</p>
          <h2>A little closer to your next stay.</h2>
          <p>Create your account to keep your travel details together.</p>
          <form className="entity-form" onSubmit={register}>
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <label>
              Confirm password
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="Your password again"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
              {loading ? 'Creating account…' : 'Create account'}
              <Icon name="arrow" size={17} />
            </button>
          </form>
          <p className="login-register">
            Already have an account? <Link href="/login">Sign in</Link>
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
