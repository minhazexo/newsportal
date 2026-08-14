import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getUserRole, redirectUrlForRole } from '@/lib/role'

const navLinks = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/articles', label: 'Articles' },
  { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/comments', label: 'Comments' },
]

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const role = await getUserRole()
  const destination = redirectUrlForRole(role)
  if (destination) redirect(destination)

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10">
      <header className="border-b-[3px] border-rule-black pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
          Newsroom
        </p>
        <h1 className="mt-2 font-serif text-3xl font-black text-ink">News Portal Admin</h1>
        <nav className="mt-5 flex flex-wrap gap-1" aria-label="Admin sections">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="border border-rule-dark px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider text-ink-muted transition-colors hover:border-ink hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/"
            className="ml-auto px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider text-link hover:underline"
          >
            ← View site
          </Link>
        </nav>
      </header>
      <main className="pt-8">{children}</main>
    </div>
  )
}
