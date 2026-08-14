'use client'

import { useState, type FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'

export function SignInForm({ oauthProviders }: { oauthProviders: string[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') ?? '/profile'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const res = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)

    if (res?.error) {
      setError(
        res.error === 'CredentialsSignin'
          ? 'Invalid email or password.'
          : 'Unable to sign in right now. Please try again.'
      )
    } else {
      router.push(callbackUrl)
      router.refresh()
    }
  }

  const inputClass =
    'w-full border border-rule bg-paper px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-faint focus:border-link focus:outline-none'

  return (
    <div>
      <form onSubmit={onSubmit} className="space-y-4">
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
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="••••••••"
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
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      {oauthProviders.length > 0 && (
        <div className="mt-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-rule" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-ink-faint">
              or continue with
            </span>
            <span className="h-px flex-1 bg-rule" />
          </div>
          <div className="flex flex-col gap-2">
            {oauthProviders.includes('google') && (
              <button
                onClick={() => signIn('google', { callbackUrl })}
                className="border border-rule px-4 py-2.5 text-[13px] font-bold text-ink transition-colors hover:bg-paper-section"
              >
                Google
              </button>
            )}
            {oauthProviders.includes('github') && (
              <button
                onClick={() => signIn('github', { callbackUrl })}
                className="border border-rule px-4 py-2.5 text-[13px] font-bold text-ink transition-colors hover:bg-paper-section"
              >
                GitHub
              </button>
            )}
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        New here?{' '}
        <Link href="/auth/signup" className="font-bold text-link hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
