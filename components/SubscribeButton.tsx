'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

type SubscribeButtonProps = {
  plan: 'digital' | 'premium'
  className?: string
  children?: React.ReactNode
}

/**
 * Starts a Stripe Checkout session for the given plan, or routes signed-out
 * visitors to sign in first. Shows inline errors (e.g. missing Stripe keys)
 * instead of crashing.
 */
export function SubscribeButton({ plan, className, children }: SubscribeButtonProps) {
  const { status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function startCheckout() {
    setError('')
    if (status === 'unauthenticated') {
      router.push(`/auth/signin?callbackUrl=${encodeURIComponent('/subscribe')}`)
      return
    }
    if (status !== 'authenticated') return // still loading session
    if (loading) return

    setLoading(true)
    try {
      const res = await fetch('/api/subscriptions/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = (await res.json()) as { url?: string; error?: string }
      if (res.ok && data.url) {
        window.location.href = data.url
        return
      }
      setError(data.error ?? 'Could not start checkout.')
    } catch {
      setError('Could not start checkout. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={startCheckout}
        disabled={loading || status === 'loading'}
        className={`rounded-[2px] bg-link px-6 py-2.5 text-[12px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-link-dark disabled:cursor-not-allowed disabled:opacity-60 ${
          className ?? ''
        }`}
      >
        {loading ? 'Starting checkout…' : (children ?? 'Subscribe now')}
      </button>
      {error && <p className="mt-2 text-[12px] text-accent">{error}</p>}
    </div>
  )
}
