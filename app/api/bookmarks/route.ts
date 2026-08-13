import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const { userId, articleId } = await request.json()

    const existing = await prisma.bookmark.findUnique({
      where: { userId_articleId: { userId, articleId } }
    })

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } })
      return NextResponse.json({ bookmarked: false })
    } else {
      await prisma.bookmark.create({
        data: { userId, articleId }
      })
      return NextResponse.json({ bookmarked: true })
    }
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to toggle bookmark' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ bookmarks: [] })
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId },
      include: { article: true },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ bookmarks })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch bookmarks' },
      { status: 500 }
    )
  }
}