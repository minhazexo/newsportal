'use client'

import { useState, type FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export function SignUpForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/profile'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => null)
        setError(data?.error ?? 'Registration failed. Please try again.')
        setLoading(false)
        return
      }

      const signInRes = await signIn('credentials', { email, password, redirect: false })
      if (signInRes?.error) {
        router.push('/auth/signin?registered=1')
        router.refresh()
        return
      }
      router.push(callbackUrl)
      router.refresh()
    } catch {
      setError('Could not reach the server. Please try again.')
      setLoading(false)
    }
  }

  const inputClass =
    'w-full border border-rule bg-paper px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint focus:border-link focus:outline-none'

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          Name
        </label>
        <input
          id="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          placeholder="Jane Reader"
        />
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
          placeholder="you@example.com"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputClass}
          placeholder="At least 8 characters"
        />
      </div>

      {error && (
        <p className="border border-accent/40 bg-accent/5 px-3 py-2 text-[13px] text-accent">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-ink px-4 py-3 text-[13px] font-bold uppercase tracking-wider text-paper transition-colors hover:bg-ink-muted disabled:opacity-60"
      >
        {loading ? 'Creating account…' : 'Create Account'}
      </button>

      <p className="text-center text-[13px] text-ink-muted">
        Already a subscriber?{' '}
        <Link href="/auth/signin" className="font-bold text-link hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  )
}
