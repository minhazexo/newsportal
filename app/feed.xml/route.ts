import { prisma } from '@/lib/prisma'
import { gridStories } from '@/lib/demo'

export const dynamic = 'force-dynamic'

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** GET /feed.xml — RSS 2.0 feed of the latest published articles. */
export async function GET() {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

  type FeedItem = { title: string; slug: string; date: Date; author: string; category: string; description: string }
  let items: FeedItem[] = []

  try {
    const articles = await prisma.article.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 20,
      include: { author: true, category: true },
    })
    items = articles.map((article) => ({
      title: article.title,
      slug: article.slug,
      date: article.publishedAt,
      author: article.author.name,
      category: article.category.name,
      description: article.excerpt ?? article.content.slice(0, 200),
    }))
  } catch {
    items = gridStories.slice(0, 20).map((story) => ({
      title: story.title,
      slug: story.slug,
      date: new Date(story.date),
      author: story.author,
      category: story.category,
      description: story.excerpt,
    }))
  }

  const channel = items
    .map((item) => {
      const url = `${base}/article/${item.slug}`
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${item.date.toUTCString()}</pubDate>
      <author>${escapeXml(item.author)}</author>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.description)}</description>
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>News Portal</title>
    <link>${base}</link>
    <description>Independent journalism, funded by readers.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml" />
${channel}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 's-maxage=300, stale-while-revalidate',
    },
  })
}
