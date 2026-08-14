'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Props = {
  method?: 'PATCH' | 'DELETE'
  url: string
  body?: unknown
  label: string
  confirm?: string
  variant?: 'approve' | 'reject' | 'danger'
}

export function AdminActionButton({
  method = 'PATCH',
  url,
  body,
  label,
  confirm,
  variant = 'approve',
}: Props) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run() {
    if (confirm && !window.confirm(confirm)) return
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      const data = (await res.json()) as { error?: string }
      if (res.ok) {
        router.refresh()
      } else {
        setError(data.error ?? 'Action failed.')
      }
    } catch {
      setError('Action failed.')
    } finally {
      setBusy(false)
    }
  }

  const styles =
    variant === 'approve'
      ? 'border-link/50 text-link hover:bg-link hover:text-white'
      : variant === 'reject'
      ? 'border-rule-dark text-ink-muted hover:border-accent hover:text-accent'
      : 'border-accent/50 text-accent hover:bg-accent hover:text-white'

  return (
    <div>
      <button
        onClick={run}
        disabled={busy}
        className={`border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-50 ${styles}`}
      >
        {busy ? '…' : label}
      </button>
      {error && <p className="mt-1 text-[11px] text-accent">{error}</p>}
    </div>
  )
}
