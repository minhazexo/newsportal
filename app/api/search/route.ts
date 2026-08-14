import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { searchDemoStories } from '@/lib/demo'

export const dynamic = 'force-dynamic'

/** GET /api/search?q=... — full-text-ish search over articles (demo fallback). */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q')?.toLowerCase().trim() || ''
  const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 25)

  if (!query) {
    return NextResponse.json({ results: [] })
  }

  try {
    const articles = await prisma.article.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { content: { contains: query, mode: 'insensitive' } },
          { excerpt: { contains: query, mode: 'insensitive' } },
        ],
      },
      take: limit,
      orderBy: { publishedAt: 'desc' },
      include: { author: true, category: true },
    })
    return NextResponse.json({ results: articles })
  } catch {
    // Demo fallback so search works before the database is connected.
    const results = searchDemoStories(query, limit).map((story) => ({
      id: story.id,
      title: story.title,
      slug: story.slug,
      excerpt: story.excerpt,
      featuredImage: story.image,
      publishedAt: story.date,
      author: { name: story.author },
      category: { name: story.category },
    }))
    return NextResponse.json({ results, demo: true })
  }
}
