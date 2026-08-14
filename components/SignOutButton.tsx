'use client'

import { signOut } from 'next-auth/react'

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/' })}
      className="border border-rule px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-paper-section"
    >
      Sign Out
    </button>
  )
}
