import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getDemoStory } from '@/lib/demo'

export const dynamic = 'force-dynamic'

/** GET /api/articles/[slug] — a single article (with demo fallback). */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  try {
    const article = await prisma.article.findUnique({
      where: { slug },
      include: { author: true, category: true, tags: true },
    })
    if (article) {
      return NextResponse.json({ article })
    }
  } catch {
    // fall through to demo content
  }

  const demo = getDemoStory(slug)
  if (demo) {
    return NextResponse.json({
      article: {
        ...demo,
        author: { name: demo.author },
        category: { name: demo.category },
        publishedAt: demo.date,
      },
    })
  }

  return NextResponse.json({ error: 'Article not found' }, { status: 404 })
}
