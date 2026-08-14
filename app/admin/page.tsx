import Link from 'next/link'
import { format } from 'date-fns'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Dashboard · News Portal Admin' }

export default async function AdminDashboardPage() {
  let stats: {
    articles: number
    published: number
    draft: number
    pendingComments: number
    users: number
    subscribers: number
  } | null = null
  let recent: {
    id: string
    title: string
    slug: string
    status: string
    publishedAt: Date
    author: { name: string }
  }[] = []
  let dbError = ''

  try {
    const [
      articles,
      published,
      draft,
      pendingComments,
      users,
      subscribers,
      recentRows,
    ] = await Promise.all([
      prisma.article.count(),
      prisma.article.count({ where: { status: 'PUBLISHED' } }),
      prisma.article.count({ where: { status: 'DRAFT' } }),
      prisma.comment.count({ where: { status: 'PENDING' } }),
      prisma.user.count(),
      prisma.subscription.count({ where: { status: { in: ['active', 'trialing'] } } }),
      prisma.article.findMany({
        orderBy: { publishedAt: 'desc' },
        take: 5,
        select: { id: true, title: true, slug: true, status: true, publishedAt: true, author: { select: { name: true } } },
      }),
    ])
    stats = { articles, published, draft, pendingComments, users, subscribers }
    recent = recentRows
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      dbError = 'The database is not connected — connect DATABASE_URL and run the migration + seed to power the newsroom.'
    } else {
      dbError = 'Could not load dashboard data.'
    }
  }

  const cards = stats
    ? [
        { label: 'Articles', value: stats.articles },
        { label: 'Published', value: stats.published },
        { label: 'Drafts', value: stats.draft },
        { label: 'Pending comments', value: stats.pendingComments },
        { label: 'Readers', value: stats.users },
        { label: 'Subscribers', value: stats.subscribers },
      ]
    : []

  return (
    <div>
      {dbError && (
        <div className="mb-6 border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          {dbError}
        </div>
      )}

      {stats ? (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {cards.map((card) => (
              <div key={card.label} className="border border-rule bg-paper-section px-4 py-5 text-center">
                <p className="font-serif text-3xl font-black text-ink">{card.value}</p>
                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                  {card.label}
                </p>
              </div>
            ))}
          </div>

          <section className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="border-b-2 border-rule-black pb-1 font-serif text-xl font-black text-ink">
                Recently published
              </h2>
              <Link href="/admin/articles/new" className="bg-link px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider text-white hover:bg-link-dark">
                + New article
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="mt-4 font-serif text-[15px] text-ink-muted">
                No articles yet. Run <code className="rounded bg-paper-section px-1">npm run seed</code>{' '}
                to load demo stories, or write your first one.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-rule">
                {recent.map((article) => (
                  <li key={article.id} className="flex items-center justify-between gap-4 py-3">
                    <div>
                      <Link href={`/admin/articles/${article.id}/edit`} className="font-serif text-[16px] font-bold text-ink hover:underline">
                        {article.title}
                      </Link>
                      <p className="mt-0.5 text-[12px] text-ink-muted">
                        {article.author.name} · {format(article.publishedAt, 'MMM d, yyyy')}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        article.status === 'PUBLISHED'
                          ? 'border-link/40 text-link'
                          : article.status === 'DRAFT'
                          ? 'border-accent/40 text-accent'
                          : 'border-rule-dark text-ink-muted'
                      }`}
                    >
                      {article.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <p className="font-serif text-[15px] text-ink-muted">
          Connect the database to see newsroom analytics.
        </p>
      )}
    </div>
  )
}
