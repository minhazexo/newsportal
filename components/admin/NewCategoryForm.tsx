'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function NewCategoryForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || saving) return
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), slug: slugify(name) }),
      })
      const data = (await res.json()) as { error?: string }
      if (res.ok) {
        setName('')
        router.refresh()
      } else {
        setError(data.error ?? 'Could not create the category.')
      }
    } catch {
      setError('Could not create the category.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New section name (e.g. Travel)"
        className="w-64 rounded-lg border border-rule bg-paper px-3 py-2 text-[14px] text-ink placeholder:text-ink-faint focus:border-link focus:outline-none"
      />
      <button
        type="submit"
        disabled={saving || !name.trim()}
        className="rounded-lg bg-link px-4 py-2 text-[12px] font-bold uppercase tracking-wider text-white hover:bg-link-dark disabled:opacity-50"
      >
        Add
      </button>
      {error && <p className="self-center text-[12px] text-accent">{error}</p>}
    </form>
  )
}
