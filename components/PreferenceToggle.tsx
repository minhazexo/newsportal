'use client'

import { useState } from 'react'

export function PreferenceToggle({
  preferenceKey,
  label,
  description,
  initial,
}: {
  preferenceKey: string
  label: string
  description: string
  initial: boolean
}) {
  const [checked, setChecked] = useState(initial)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function toggle(next: boolean) {
    setChecked(next)
    setSaving(true)
    setSaved(false)
    try {
      const res = await fetch('/api/profile/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: preferenceKey, value: next }),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch {
      setChecked(!next)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-start justify-between gap-6 border-b border-rule py-4 last:border-b-0">
      <div>
        <p className="text-[15px] font-bold text-ink">{label}</p>
        <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>
        {saved && <p className="mt-1 text-[12px] font-medium text-link">Saved ✓</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        disabled={saving}
        onClick={() => toggle(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? 'bg-link' : 'bg-rule-dark'
        } disabled:opacity-60`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-[22px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}
