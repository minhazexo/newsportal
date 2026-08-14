import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

/** POST /api/bookmarks — toggle a bookmark for the signed-in user. */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in to save articles.' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = z.object({ articleId: z.string().min(1) }).safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'articleId required' }, { status: 400 })
  }

  try {
    const article = await prisma.article.findUnique({
      where: { id: parsed.data.articleId },
      select: { id: true },
    })
    if (!article) {
      return NextResponse.json(
        { error: 'This story cannot be saved yet — it exists only in demo mode.' },
        { status: 404 }
      )
    }

    const existing = await prisma.bookmark.findUnique({
      where: { userId_articleId: { userId: session.user.id, articleId: parsed.data.articleId } },
    })

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } })
      return NextResponse.json({ bookmarked: false })
    }

    await prisma.bookmark.create({
      data: { userId: session.user.id, articleId: parsed.data.articleId },
    })
    return NextResponse.json({ bookmarked: true })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'Saving articles needs the database to be connected.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: 'Failed to update bookmark.' }, { status: 500 })
  }
}

/** GET /api/bookmarks — the signed-in user's saved articles. */
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ bookmarks: [], ids: [] })
  }

  try {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: session.user.id },
      include: { article: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({
      bookmarks,
      ids: bookmarks.map((bookmark) => bookmark.articleId),
    })
  } catch {
    return NextResponse.json({ bookmarks: [], ids: [] })
  }
}
