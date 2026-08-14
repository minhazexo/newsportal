'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ThemeToggle } from './ThemeToggle'
import { SearchOverlay } from './SearchOverlay'

const sections = [
  'U.S.',
  'World',
  'Business',
  'Technology',
  'Science',
  'Sports',
  'Culture',
  'Politics',
  'Opinion',
  'Video',
  'Food',
  'Travel',
]

export function Header() {
  const { data: session, status } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [date, setDate] = useState('')

  useEffect(() => {
    setDate(
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    )
  }, [])

  return (
    <>
      {/* Utility bar */}
      <div className="sticky top-0 z-50 border-b border-rule bg-paper">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-1.5 text-[11px]">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-medium text-ink">{date}</span>
            <span className="hidden text-rule-dark sm:inline">|</span>
            <span className="hidden items-center gap-1 text-ink-muted sm:flex">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
              </svg>
              78°
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a href="#" className="hidden text-ink-muted hover:text-ink md:inline">
              Today&rsquo;s Paper
            </a>
            <a href="#" className="hidden text-ink-muted hover:text-ink md:inline">
              Games
            </a>
            <ThemeToggle />
            {status === 'authenticated' ? (
              <>
                <Link
                  href="/profile"
                  className="hidden text-ink-muted hover:text-ink sm:inline"
                >
                  {session?.user?.name ?? 'Profile'}
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="border border-rule-dark px-2.5 py-1 font-bold uppercase tracking-wide text-ink transition-colors hover:bg-rule"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <a
                  href="/auth/signin"
                  className="border border-rule-dark px-2.5 py-1 font-bold uppercase tracking-wide text-ink transition-colors hover:bg-rule"
                >
                  Log In
                </a>
                <Link
                  href="/subscribe"
                  className="bg-link px-2.5 py-1 font-bold uppercase tracking-wide text-white transition-colors hover:bg-link-dark"
                >
                  Subscribe
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Masthead */}
      <div className="border-b-[3px] border-rule-black bg-paper">
        <div className="mx-auto grid max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="flex h-8 w-8 flex-col items-center justify-center gap-1 lg:hidden"
            >
              <span className="block h-0.5 w-5 rounded bg-ink" />
              <span className="block h-0.5 w-5 rounded bg-ink" />
              <span className="block h-0.5 w-5 rounded bg-ink" />
            </button>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex h-8 w-8 items-center justify-center text-ink transition-opacity hover:opacity-70"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          </div>
          <Link
            href="/"
            className="text-center font-serif text-[26px] font-black leading-none tracking-tight text-ink sm:text-[32px]"
          >
            News Portal
          </Link>
          <div className="flex items-center justify-end gap-3">
            <Link
              href="/subscribe"
              className="hidden text-[12px] text-ink-muted hover:text-ink md:block"
            >
              Subscribe for $0.50/week
            </Link>
            <Link
              href="/subscribe"
              className="rounded-[2px] bg-link px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-link-dark"
            >
              Subscribe
            </Link>
          </div>
        </div>
      </div>

      {/* Section nav */}
      <nav className="border-b border-rule bg-paper" aria-label="Sections">
        <div className="mx-auto flex max-w-[1280px] items-center px-4">
          <ul className="flex flex-1 items-center overflow-x-auto [scrollbar-width:none]">
            <li>
              <Link
                href="/live"
                className="block whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-2.5 text-[12px] font-bold uppercase tracking-wider text-accent transition-colors hover:border-accent"
              >
                Live
              </Link>
            </li>
            {sections.map((section) => (
              <li key={section}>
                <a
                  href="#"
                  className="block whitespace-nowrap border-b-[3px] border-transparent px-3.5 py-2.5 text-[12px] font-bold uppercase tracking-wider text-ink-muted transition-colors hover:border-ink hover:text-ink"
                >
                  {section}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-b border-rule bg-paper lg:hidden">
          <ul className="mx-auto grid max-w-[1280px] grid-cols-2 gap-1 px-4 py-4">
            <li>
              <Link
                href="/live"
                className="block px-2 py-2 text-[13px] font-bold uppercase tracking-wide text-accent hover:underline"
              >
                Live
              </Link>
            </li>
            {sections.map((section) => (
              <li key={section}>
                <a
                  href="#"
                  className="block px-2 py-2 text-[13px] font-bold uppercase tracking-wide text-ink hover:underline"
                >
                  {section}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </>
  )
}
