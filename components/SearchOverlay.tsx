'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'

export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center bg-paper/95 pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="search"
      aria-label="Search"
    >
      <div className="flex w-full max-w-[680px] items-center border-b-2 border-rule-black pb-2">
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              router.push(`/api/search?q=${encodeURIComponent(query.trim())}`)
            }
          }}
          placeholder="Search News Portal"
          className="flex-1 bg-transparent font-serif text-[28px] text-ink outline-none placeholder:text-ink-faint"
        />
        <button
          onClick={onClose}
          aria-label="Close search"
          className="p-0 pl-3 text-[32px] leading-none text-ink"
        >
          &times;
        </button>
      </div>
    </div>
  )
}
