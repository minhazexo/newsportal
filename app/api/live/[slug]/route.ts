import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { demoLiveUpdates } from '@/lib/demo'

export const dynamic = 'force-dynamic'

/** GET /api/live/[slug] — live updates for a category (with demo fallback). */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  try {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: { liveUpdates: { orderBy: { publishedAt: 'desc' }, take: 30 } },
    })
    if (category) {
      return NextResponse.json({ updates: category.liveUpdates })
    }
    return NextResponse.json({ error: 'Category not found' }, { status: 404 })
  } catch {
    // demo fallback
    const updates = demoLiveUpdates.filter((u) => u.categorySlug === slug)
    if (updates.length > 0) {
      return NextResponse.json({ updates, demo: true })
    }
    return NextResponse.json({ error: 'Category not found' }, { status: 404 })
  }
}
