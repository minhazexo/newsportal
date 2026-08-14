import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { ArticleEditor, type ArticleInitial } from '@/components/admin/ArticleEditor'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Edit Article · News Portal Admin' }

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  let article: ArticleInitial | null = null
  let categories: { id: string; name: string }[] = []

  try {
    const [row, categoryRows] = await Promise.all([
      prisma.article.findUnique({
        where: { id },
        include: { tags: { select: { name: true } } },
      }),
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
    ])
    categories = categoryRows
    if (row) {
      article = {
        id: row.id,
        title: row.title,
        slug: row.slug,
        excerpt: row.excerpt,
        content: row.content,
        featuredImage: row.featuredImage,
        videoUrl: row.videoUrl,
        categoryId: row.categoryId,
        tags: row.tags,
        status: row.status,
        scheduledAt: row.scheduledAt ? row.scheduledAt.toISOString() : null,
        isSubscriberOnly: row.isSubscriberOnly,
        metaTitle: row.metaTitle,
        metaDescription: row.metaDescription,
      }
    }
  } catch {
    article = null
  }

  if (!article) notFound()

  return (
    <div>
      <h2 className="border-b-2 border-rule-black pb-1 font-serif text-xl font-black text-ink">
        Edit article
      </h2>
      <div className="mt-6">
        <ArticleEditor categories={categories} initial={article} />
      </div>
    </div>
  )
}
