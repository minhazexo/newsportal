'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { format } from 'date-fns'

type Comment = {
  id: string
  content: string
  createdAt: string
  user: { name: string | null; avatarUrl: string | null }
}

type Props = { articleId: string; demo: boolean }

export function CommentSection({ articleId, demo }: Props) {
  const { status } = useSession()
  const router = useRouter()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (demo) {
      setLoading(false)
      return
    }
    fetch(`/api/comments?articleId=${encodeURIComponent(articleId)}`)
      .then((res) => res.json())
      .then((data) => setComments(data.comments ?? []))
      .catch(() => setComments([]))
      .finally(() => setLoading(false))
  }, [articleId, demo])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (status !== 'authenticated') {
      router.push(
        `/auth/signin?callbackUrl=${encodeURIComponent(
          typeof window !== 'undefined' ? window.location.pathname : '/'
        )}`
      )
      return
    }
    if (content.trim().length < 2 || posting) return
    setPosting(true)
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ articleId, content: content.trim() }),
      })
      const data = (await res.json()) as { error?: string; moderated?: boolean }
      if (res.ok) {
        setContent('')
        setNotice(
          'Thanks! Your comment is in the moderation queue and will appear once approved.'
        )
        if (data.moderated) setNotice((n) => n)
      } else {
        setError(data.error ?? 'Could not post your comment.')
      }
    } catch {
      setError('Could not post your comment.')
    } finally {
      setPosting(false)
    }
  }

  return (
    <section className="mt-14 border-t border-rule pt-10">
      <h2 className="font-serif text-2xl font-black text-ink">Comments</h2>

      {demo ? (
        <p className="mt-4 font-serif text-[15px] text-ink-muted">
          Comments are moderated and will appear here once the database is connected and
          seeded with real articles.
        </p>
      ) : (
        <>
          <form onSubmit={submit} className="mt-6">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              placeholder={
                status === 'authenticated'
                  ? 'Join the conversation…'
                  : 'Sign in to join the conversation…'
              }
              className="w-full resize-y rounded-lg border border-rule bg-paper px-4 py-3 font-serif text-[15px] text-ink placeholder:text-ink-faint focus:border-link focus:outline-none"
            />
            <div className="mt-3 flex items-center gap-4">
              <button
                type="submit"
                disabled={posting || content.trim().length < 2}
                className="rounded-[2px] bg-link px-5 py-2 text-[12px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-link-dark disabled:opacity-50"
              >
                {posting ? 'Posting…' : 'Post comment'}
              </button>
              {notice && <p className="text-[13px] text-link">{notice}</p>}
              {error && <p className="text-[13px] text-accent">{error}</p>}
            </div>
          </form>

          <div className="mt-8 space-y-6">
            {loading && <p className="text-[13px] text-ink-faint">Loading comments…</p>}
            {!loading && comments.length === 0 && (
              <p className="font-serif text-[15px] text-ink-muted">
                Be the first to comment on this story.
              </p>
            )}
            {comments.map((comment) => (
              <div key={comment.id} className="border-b border-rule pb-5">
                <div className="flex items-center gap-2 text-[12px] text-ink-muted">
                  <span className="font-bold text-ink">
                    {comment.user.name ?? 'Reader'}
                  </span>
                  <span>·</span>
                  <time dateTime={comment.createdAt}>
                    {format(new Date(comment.createdAt), 'MMM d, yyyy · h:mm a')}
                  </time>
                </div>
                <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink">
                  {comment.content}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
