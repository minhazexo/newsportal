import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { gridStories } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: 'hourly', priority: 1 },
    { url: `${base}/live`, changeFrequency: 'hourly', priority: 0.7 },
    { url: `${base}/subscribe`, changeFrequency: 'monthly', priority: 0.6 },
  ]

  try {
    const articles = await prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: 'desc' },
    })
    staticRoutes.push(
      ...articles.map((article) => ({
        url: `${base}/article/${article.slug}`,
        lastModified: article.updatedAt,
        changeFrequency: 'hourly' as const,
        priority: 0.8,
      }))
    )
  } catch {
    staticRoutes.push(
      ...gridStories.map((story) => ({
        url: `${base}/article/${story.slug}`,
        lastModified: new Date(story.date),
        changeFrequency: 'hourly' as const,
        priority: 0.8,
      }))
    )
  }

  return staticRoutes
}
