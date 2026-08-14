import { format } from 'date-fns'
import { prisma } from '@/lib/prisma'
import { AdminActionButton } from '@/components/admin/AdminActionButton'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Comments · News Portal Admin' }

const tabs = ['PENDING', 'APPROVED', 'REJECTED'] as const

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const active = (tabs as readonly string[]).includes(status ?? '') ? (status as (typeof tabs)[number]) : 'PENDING'

  let comments: {
    id: string
    content: string
    status: string
    createdAt: Date
    user: { name: string | null; email: string }
    article: { title: string; slug: string }
  }[] = []
  let dbError = ''

  try {
    comments = await prisma.comment.findMany({
      where: { status: active },
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { name: true, email: true } },
        article: { select: { title: true, slug: true } },
      },
    })
  } catch {
    dbError = 'The database is not connected — comments will appear here once it is.'
  }

  return (
    <div>
      <h2 className="border-b-2 border-rule-black pb-1 font-serif text-xl font-black text-ink">
        Comments
      </h2>

      <nav className="mt-5 flex gap-1" aria-label="Comment status">
        {tabs.map((tab) => (
          <a
            key={tab}
            href={`/admin/comments?status=${tab}`}
            className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${
              active === tab ? 'bg-ink text-paper' : 'border border-rule-dark text-ink-muted hover:text-ink'
            }`}
          >
            {tab}
          </a>
        ))}
      </nav>

      {dbError && (
        <div className="mt-6 border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          {dbError}
        </div>
      )}

      {!dbError && comments.length === 0 && (
        <p className="mt-6 font-serif text-[15px] text-ink-muted">
          No {active.toLowerCase()} comments.
        </p>
      )}

      <ul className="mt-6 space-y-4">
        {comments.map((comment) => (
          <li key={comment.id} className="border border-rule bg-paper-section p-5">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
              <span className="font-bold text-ink">{comment.user.name ?? comment.user.email}</span>
              <span>·</span>
              <time dateTime={comment.createdAt.toISOString()}>
                {format(comment.createdAt, 'MMM d, yyyy · h:mm a')}
              </time>
              <span>·</span>
              <a href={`/article/${comment.article.slug}`} className="text-link hover:underline">
                {comment.article.title}
              </a>
            </div>
            <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink">
              {comment.content}
            </p>
            {active === 'PENDING' && (
              <div className="mt-4 flex gap-2">
                <AdminActionButton
                  label="Approve"
                  variant="approve"
                  url={`/api/admin/comments/${comment.id}`}
                  body={{ status: 'APPROVED' }}
                />
                <AdminActionButton
                  label="Reject"
                  variant="reject"
                  url={`/api/admin/comments/${comment.id}`}
                  body={{ status: 'REJECTED' }}
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
