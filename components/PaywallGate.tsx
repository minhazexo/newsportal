'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'

type PaywallGateProps = {
  slug: string
  subscriber: boolean
  signedIn: boolean
  /** Server already decided this reader is blocked (meter tripped or subscriber-only). */
  initiallyBlocked: boolean
  quotaUsed: number
  limit: number
  teaser: string[]
  children: ReactNode
}

/**
 * Metered paywall gate. Renders the full article when the reader has quota
 * left; shows the teaser plus a subscription prompt once the free monthly
 * allowance is used up or the story is subscriber-only. The view counter is
 * tracked in an httpOnly cookie by POST /api/paywall/view.
 */
export function PaywallGate({
  slug,
  subscriber,
  signedIn,
  initiallyBlocked,
  quotaUsed,
  limit,
  teaser,
  children,
}: PaywallGateProps) {
  const [blocked, setBlocked] = useState(initiallyBlocked)

  useEffect(() => {
    if (subscriber || initiallyBlocked) return
    let cancelled = false

    fetch('/api/paywall/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.ok && (data.count ?? quotaUsed) >= limit) {
          setBlocked(true)
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [slug, subscriber, initiallyBlocked, quotaUsed, limit])

  if (subscriber) {
    return <>{children}</>
  }

  if (blocked) {
    return (
      <div>
        <div className="space-y-5 font-serif text-[19px] leading-[1.7] text-ink">
          {teaser.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>

        <aside className="mt-10 border-y-[3px] border-rule-black bg-paper-section px-6 py-8 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">
            {quotaUsed >= limit ? 'Free article limit reached' : 'Subscriber-only story'}
          </p>
          <h2 className="mx-auto mt-3 max-w-md font-serif text-2xl font-black leading-tight text-ink">
            {quotaUsed >= limit
              ? 'You\u2019ve read all your free articles this month.'
              : 'This story is available to subscribers.'}
          </h2>
          <p className="mx-auto mt-3 max-w-md font-serif text-[15px] leading-relaxed text-ink-muted">
            {quotaUsed >= limit
              ? 'Subscribe for unlimited access to independent journalism, the Daily Briefing, and subscriber-only stories.'
              : 'Subscribe to unlock unlimited access and every subscriber-only story we publish.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/subscribe"
              className="rounded-[2px] bg-link px-6 py-2.5 text-[12px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-link-dark"
            >
              Subscribe
            </Link>
            {!signedIn && (
              <Link
                href="/auth/signin"
                className="px-3 py-2.5 text-[12px] font-bold uppercase tracking-wider text-link hover:underline"
              >
                Log in
              </Link>
            )}
          </div>
        </aside>
      </div>
    )
  }

  return <>{children}</>
}
