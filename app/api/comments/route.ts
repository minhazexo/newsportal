import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

/** GET /api/comments?articleId=... — approved comments for an article. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const articleId = searchParams.get('articleId')
  if (!articleId) {
    return NextResponse.json({ comments: [] })
  }

  try {
    const comments = await prisma.comment.findMany({
      where: { articleId, status: 'APPROVED' },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { name: true, avatarUrl: true } } },
    })
    return NextResponse.json({ comments })
  } catch {
    return NextResponse.json({ comments: [], demo: true })
  }
}

const commentSchema = z.object({
  articleId: z.string().min(1).max(100),
  content: z.string().trim().min(2).max(2000),
})

/** POST /api/comments — signed-in users create a comment (held for moderation). */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in to comment.' }, { status: 401 })
  }
  if (!rateLimit(`comments:${session.user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: 'Too many comments — slow down.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = commentSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Comment must be 2–2000 characters.' }, { status: 400 })
  }

  try {
    const article = await prisma.article.findUnique({
      where: { id: parsed.data.articleId },
      select: { id: true },
    })
    if (!article) {
      return NextResponse.json(
        { error: 'This story is not available for comments yet (database not seeded?).' },
        { status: 404 }
      )
    }

    const comment = await prisma.comment.create({
      data: {
        articleId: parsed.data.articleId,
        userId: session.user.id,
        content: parsed.data.content,
      },
    })
    return NextResponse.json({ comment, moderated: true }, { status: 201 })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'Comments need the database to be connected.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: 'Could not post your comment.' }, { status: 500 })
  }
}
