'use client'

import { useState } from 'react'

type Props = { title: string; slug: string }

export function ArticleShareBar({ title, slug }: Props) {
  const [copied, setCopied] = useState(false)

  const url = typeof window !== 'undefined' ? window.location.href : `/article/${slug}`
  const encoded = encodeURIComponent(url)
  const encodedTitle = encodeURIComponent(title)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable — no-op
    }
  }

  return (
    <div className="mt-12 border-t border-rule pt-6">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href={`https://twitter.com/intent/tweet?url=${encoded}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-paper-section px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-rule"
        >
          Share on X
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-lg bg-paper-section px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-rule"
        >
          Share on Facebook
        </a>
        <button
          onClick={copyLink}
          className="rounded-lg bg-paper-section px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-rule"
        >
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>
    </div>
  )
}
