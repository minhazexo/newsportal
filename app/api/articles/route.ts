import { NextRequest, NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { gridStories } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)
  const limit = Math.min(Math.max(1, parseInt(searchParams.get('limit') || '10') || 10), 50)
  const category = searchParams.get('category')
  const tag = searchParams.get('tag')

  const skip = (page - 1) * limit

  const where: Prisma.ArticleWhereInput = {}
  if (category) where.category = { slug: category }
  if (tag) where.tags = { some: { slug: tag } }

  try {
    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: limit,
        orderBy: { publishedAt: 'desc' },
        include: {
          author: true,
          category: true,
          tags: true,
        },
      }),
      prisma.article.count({ where }),
    ])

    return NextResponse.json({
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    // Demo fallback so the articles feed works before the database is
    // connected and seeded (mirrors /api/search and /api/live).
    const matching = gridStories.filter((story) => {
      if (category && story.category.toLowerCase() !== category.toLowerCase()) return false
      if (tag && !story.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false
      return true
    })
    const total = matching.length
    const articles = matching.slice(skip, skip + limit).map((story) => ({
      id: story.id,
      title: story.title,
      slug: story.slug,
      excerpt: story.excerpt,
      content: story.content,
      featuredImage: story.image,
      videoUrl: null,
      status: 'PUBLISHED',
      publishedAt: story.date,
      readTime: story.readTime,
      isSubscriberOnly: story.subscriberOnly ?? false,
      author: { name: story.author },
      category: { name: story.category },
      tags: story.tags.map((name) => ({ name })),
    }))

    return NextResponse.json({
      articles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      demo: true,
    })
  }
}
