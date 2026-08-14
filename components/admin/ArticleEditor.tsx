'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export type EditorCategory = { id: string; name: string }

export type ArticleInitial = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  featuredImage: string | null
  videoUrl: string | null
  categoryId: string
  tags: { name: string }[]
  status: 'DRAFT' | 'PUBLISHED' | 'SCHEDULED'
  scheduledAt: string | null
  isSubscriberOnly: boolean
  metaTitle: string | null
  metaDescription: string | null
}

type Props = {
  categories: EditorCategory[]
  initial?: ArticleInitial
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function toDatetimeLocal(iso: string | null) {
  if (!iso) return ''
  const date = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

export function ArticleEditor({ categories, initial }: Props) {
  const router = useRouter()
  const isEdit = !!initial

  const [form, setForm] = useState({
    title: initial?.title ?? '',
    slug: initial?.slug ?? '',
    excerpt: initial?.excerpt ?? '',
    content: initial?.content ?? '',
    featuredImage: initial?.featuredImage ?? '',
    videoUrl: initial?.videoUrl ?? '',
    categoryId: initial?.categoryId ?? categories[0]?.id ?? '',
    tags: initial?.tags.map((tag) => tag.name).join(', ') ?? '',
    status: initial?.status ?? 'DRAFT',
    scheduledAt: toDatetimeLocal(initial?.scheduledAt ?? null),
    isSubscriberOnly: initial?.isSubscriberOnly ?? false,
    metaTitle: initial?.metaTitle ?? '',
    metaDescription: initial?.metaDescription ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState('')

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleUpload(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setUploadMsg('')
    try {
      const body = new FormData()
      body.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body })
      const data = (await res.json()) as { url?: string; error?: string }
      if (res.ok && data.url) {
        set('featuredImage', data.url)
        setUploadMsg('Uploaded — image URL filled in.')
      } else {
        setUploadMsg(data.error ?? 'Upload failed.')
      }
    } catch {
      setUploadMsg('Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)

    const slug = form.slug.trim() || slugify(form.title)
    const payload = {
      title: form.title,
      slug,
      excerpt: form.excerpt || null,
      content: form.content,
      featuredImage: form.featuredImage || null,
      videoUrl: form.videoUrl || null,
      categoryId: form.categoryId,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      status: form.status,
      scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : null,
      isSubscriberOnly: form.isSubscriberOnly,
      metaTitle: form.metaTitle || null,
      metaDescription: form.metaDescription || null,
    }

    try {
      const res = await fetch(isEdit ? `/api/admin/articles/${initial.id}` : '/api/admin/articles', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await res.json()) as { error?: string }
      if (res.ok) {
        router.push('/admin/articles')
        router.refresh()
        return
      }
      setError(data.error ?? 'Could not save the article.')
    } catch {
      setError('Could not save the article.')
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    'w-full rounded-lg border border-rule bg-paper px-3 py-2 text-[14px] text-ink placeholder:text-ink-faint focus:border-link focus:outline-none'
  const labelClass = 'mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted'

  return (
    <form onSubmit={save} className="space-y-10">
      {error && (
        <div className="border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          {error}
        </div>
      )}

      {/* Basics */}
      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelClass}>Headline</label>
          <input
            className={inputClass}
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            required
            minLength={3}
            placeholder="The story's headline"
          />
        </div>
        <div>
          <label className={labelClass}>
            Slug{' '}
            <span className="normal-case tracking-normal text-ink-faint">
              (blank = auto from headline)
            </span>
          </label>
          <input
            className={inputClass}
            value={form.slug}
            onChange={(e) => set('slug', e.target.value)}
            placeholder="my-story-slug"
          />
        </div>
        <div>
          <label className={labelClass}>Category</label>
          <select
            className={inputClass}
            value={form.categoryId}
            onChange={(e) => set('categoryId', e.target.value)}
            required
          >
            {categories.length === 0 && <option value="">No categories yet</option>}
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Tags (comma separated)</label>
          <input
            className={inputClass}
            value={form.tags}
            onChange={(e) => set('tags', e.target.value)}
            placeholder="Cities, Climate"
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelClass}>Deck / excerpt</label>
          <input
            className={inputClass}
            value={form.excerpt}
            onChange={(e) => set('excerpt', e.target.value)}
            placeholder="One or two sentences that sell the story"
          />
        </div>
      </section>

      {/* Publish settings */}
      <section className="flex flex-wrap items-end gap-6">
        <div>
          <label className={labelClass}>Status</label>
          <select
            className={inputClass}
            value={form.status}
            onChange={(e) => set('status', e.target.value as typeof form.status)}
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="SCHEDULED">Scheduled</option>
          </select>
        </div>
        {form.status === 'SCHEDULED' && (
          <div>
            <label className={labelClass}>Publish at</label>
            <input
              type="datetime-local"
              className={inputClass}
              value={form.scheduledAt}
              onChange={(e) => set('scheduledAt', e.target.value)}
            />
          </div>
        )}
        <label className="mb-2 flex items-center gap-2 text-[13px] font-medium text-ink">
          <input
            type="checkbox"
            checked={form.isSubscriberOnly}
            onChange={(e) => set('isSubscriberOnly', e.target.checked)}
            className="h-4 w-4 accent-[var(--col-blue)]"
          />
          Subscriber-only article
        </label>
      </section>

      {/* Media */}
      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelClass}>Featured image URL</label>
          <input
            className={inputClass}
            value={form.featuredImage}
            onChange={(e) => set('featuredImage', e.target.value)}
            placeholder="https://…"
          />
          {form.featuredImage && (
            // eslint-disable-next-line @next/next/no-img-element -- admin preview
            <img
              src={form.featuredImage}
              alt="Featured image preview"
              className="mt-3 aspect-[16/9] w-full rounded-lg border border-rule object-cover"
            />
          )}
        </div>
        <div>
          <label className={labelClass}>Upload to media library</label>
          <input
            type="file"
            accept="image/*,video/*"
            disabled={uploading}
            onChange={(e) => handleUpload(e.target.files?.[0])}
            className="block w-full text-[13px] text-ink-muted file:mr-3 file:rounded file:border-0 file:bg-link file:px-4 file:py-2 file:text-[12px] file:font-bold file:text-white"
          />
          {uploadMsg && <p className="mt-2 text-[12px] text-link">{uploadMsg}</p>}
          <label className={`${labelClass} mt-5`}>Video URL (HLS or MP4)</label>
          <input
            className={inputClass}
            value={form.videoUrl}
            onChange={(e) => set('videoUrl', e.target.value)}
            placeholder="https://…/master.m3u8"
          />
        </div>
      </section>

      {/* SEO */}
      <section className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelClass}>Meta title (optional)</label>
          <input
            className={inputClass}
            value={form.metaTitle}
            onChange={(e) => set('metaTitle', e.target.value)}
            placeholder="Defaults to the headline"
          />
        </div>
        <div>
          <label className={labelClass}>Meta description (optional)</label>
          <input
            className={inputClass}
            value={form.metaDescription}
            onChange={(e) => set('metaDescription', e.target.value)}
            placeholder="Defaults to the first 160 characters"
          />
        </div>
      </section>

      {/* Body */}
      <section>
        <label className={labelClass}>Article body (blank line between paragraphs)</label>
        <textarea
          className="min-h-[320px] w-full rounded-lg border border-rule bg-paper px-4 py-3 font-serif text-[16px] leading-relaxed text-ink placeholder:text-ink-faint focus:border-link focus:outline-none"
          value={form.content}
          onChange={(e) => set('content', e.target.value)}
          required
          minLength={20}
          placeholder={'First paragraph…\n\nSecond paragraph…'}
        />
      </section>

      <div className="flex items-center gap-4 border-t border-rule pt-6">
        <button
          type="submit"
          disabled={saving}
          className="rounded-[2px] bg-link px-6 py-2.5 text-[12px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-link-dark disabled:opacity-60"
        >
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create article'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/articles')}
          className="px-4 py-2.5 text-[12px] font-bold uppercase tracking-wider text-ink-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
