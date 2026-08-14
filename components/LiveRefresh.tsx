'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

/** Revalidates the live page every 15 seconds so updates appear automatically. */
export function LiveRefresh() {
  const router = useRouter()
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    setLastUpdate(new Date())
    const interval = setInterval(() => {
      setLastUpdate(new Date())
      router.refresh()
    }, 15_000)
    return () => clearInterval(interval)
  }, [router])

  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-ink-muted">
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
      </span>
      Auto-refreshing
      {lastUpdate
        ? ` · updated ${lastUpdate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })}`
        : ''}
    </span>
  )
}
