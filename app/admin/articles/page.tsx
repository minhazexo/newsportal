import Link from 'next/link'
import { format } from 'date-fns'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Articles · News Portal Admin' }

export default async function AdminArticlesPage() {
  let articles: {
    id: string
    title: string
    slug: string
    status: string
    publishedAt: Date
    isSubscriberOnly: boolean
    author: { name: string }
    category: { name: string }
  }[] = []
  let dbError = ''

  try {
    articles = await prisma.article.findMany({
      orderBy: { publishedAt: 'desc' },
      include: { author: { select: { name: true } }, category: { select: { name: true } } },
    })
  } catch {
    dbError = 'The database is not connected — run the migration and seed to manage articles.'
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="border-b-2 border-rule-black pb-1 font-serif text-xl font-black text-ink">
          Articles ({articles.length})
        </h2>
        <Link
          href="/admin/articles/new"
          className="bg-link px-3 py-1.5 text-[12px] font-bold uppercase tracking-wider text-white hover:bg-link-dark"
        >
          + New article
        </Link>
      </div>

      {dbError && (
        <div className="mt-6 border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          {dbError}
        </div>
      )}

      {!dbError && articles.length === 0 && (
        <p className="mt-6 font-serif text-[15px] text-ink-muted">
          Nothing here yet — <Link href="/admin/articles/new" className="font-bold text-link hover:underline">write your first article</Link>.
        </p>
      )}

      {articles.length > 0 && (
        <ul className="mt-6 divide-y divide-rule">
          {articles.map((article) => (
            <li key={article.id} className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <Link
                  href={`/admin/articles/${article.id}/edit`}
                  className="block truncate font-serif text-[16px] font-bold text-ink hover:underline"
                >
                  {article.title}
                  {article.isSubscriberOnly && (
                    <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wider text-accent">
                      🔒
                    </span>
                  )}
                </Link>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  {article.category.name} · {article.author.name} ·{' '}
                  {format(article.publishedAt, 'MMM d, yyyy')}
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
    </div>
  )
}
