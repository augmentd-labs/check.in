'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function ChangePasswordPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    const res = await fetch('/api/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Something went wrong.')
      setLoading(false)
      return
    }

    router.push('/admin/guests')
    router.refresh()
  }

  return (
    <div className="flex-1 flex items-start sm:items-center justify-center py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full card p-8 sm:p-10 space-y-8">
        <div>
          <h2 className="text-center text-2xl sm:text-3xl">
            Set a new password
          </h2>
          <p className="mt-2 text-center text-sm text-ink-soft">
            Your account requires a password change before you can continue.
          </p>
        </div>

        <div className="rounded-lg bg-warning-wash border border-warning/30 p-4">
          <p className="text-sm text-warning">
            You are using a temporary default password. Choose a strong password to secure your account.
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-danger-wash p-4">
            <p className="text-sm text-danger">{error}</p>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-lg shadow-sm -space-y-px">
            <div>
              <label htmlFor="password" className="sr-only">New password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-line-strong placeholder:text-stone-light text-ink rounded-t-md focus:outline-none focus:ring-tan/40 focus:border-tan focus:z-10 sm:text-sm"
                placeholder="New password (min. 8 characters)"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="sr-only">Confirm password</label>
              <input
                id="confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-line-strong placeholder:text-stone-light text-ink rounded-b-md focus:outline-none focus:ring-tan/40 focus:border-tan focus:z-10 sm:text-sm"
                placeholder="Confirm new password"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Saving...' : 'Set password and continue'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
