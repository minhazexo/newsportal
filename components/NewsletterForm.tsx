'use client'

import { useState } from 'react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || state === 'loading') return
    setState('loading')
    setMessage('')
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (res.ok && data.ok) {
        setState('done')
      } else {
        setState('error')
        setMessage(data.error ?? 'Could not subscribe. Please try again.')
      }
    } catch {
      setState('error')
      setMessage('Could not subscribe. Please try again.')
    }
  }

  if (state === 'done') {
    return (
      <p className="mx-auto mt-6 max-w-md text-sm font-medium text-white">
        ✓ You&apos;re on the list — see you tomorrow morning.
      </p>
    )
  }

  return (
    <div>
      <form
        className="mx-auto mt-6 flex max-w-md gap-2"
        onSubmit={submit}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-sm text-white placeholder:text-gray-400 focus:border-red-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === 'loading'}
          className="shrink-0 rounded-lg bg-red-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:opacity-60"
        >
          {state === 'loading' ? 'Subscribing…' : 'Subscribe'}
        </button>
      </form>
      {state === 'error' && (
        <p className="mx-auto mt-2 max-w-md text-[12px] text-red-300">{message}</p>
      )}
    </div>
  )
}
