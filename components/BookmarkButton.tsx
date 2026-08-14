'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

type Props = { articleId: string }

/** Toggles a saved article for the signed-in user via POST /api/bookmarks. */
export function BookmarkButton({ articleId }: Props) {
  const { status } = useSession()
  const router = useRouter()
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function toggle() {
    setMessage('')
    if (status !== 'authenticated') {
      router.push(
        `/auth/signin?callbackUrl=${encodeURIComponent(
          typeof window !== 'undefined' ? window.location.pathname : '/'
        )}`
      )
      return
    }
    if (busy) return
    setBusy(true)
    try {
      const res = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId }),
      })
      const data = (await res.json()) as { bookmarked?: boolean; error?: string }
      if (res.ok && typeof data.bookmarked === 'boolean') {
        setSaved(data.bookmarked)
      } else {
        setMessage(data.error ?? 'Could not save the article.')
      }
    } catch {
      setMessage('Could not save the article.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <button
        onClick={toggle}
        disabled={busy}
        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-colors disabled:opacity-60 ${
          saved ? 'bg-link text-white' : 'bg-paper-section text-ink hover:bg-rule'
        }`}
        aria-pressed={saved}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
        </svg>
        {saved ? 'Saved' : 'Save'}
      </button>
      {message && <p className="mt-1 text-[11px] text-accent">{message}</p>}
    </div>
  )
}
