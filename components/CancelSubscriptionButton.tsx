'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/** Cancels the user's subscription at period end, then reloads the page. */
export function CancelSubscriptionButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function cancel() {
    if (loading) return
    if (!window.confirm('Cancel your subscription? You\u2019ll keep access until the end of the billing period.')) {
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/subscriptions/cancel', { method: 'POST' })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (res.ok && data.ok) {
        router.refresh()
        return
      }
      setError(data.error ?? 'Could not cancel the subscription.')
    } catch {
      setError('Could not cancel the subscription.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={cancel}
        disabled={loading}
        className="border border-rule-dark px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-60"
      >
        {loading ? 'Cancelling…' : 'Cancel subscription'}
      </button>
      {error && <p className="mt-2 text-[12px] text-accent">{error}</p>}
    </div>
  )
}
