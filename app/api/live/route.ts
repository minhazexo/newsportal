import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { demoLiveUpdates } from '@/lib/demo'

export const dynamic = 'force-dynamic'

/** GET /api/live — the latest live updates (with demo fallback). */
export async function GET() {
  try {
    const updates = await prisma.liveUpdate.findMany({
      orderBy: { publishedAt: 'desc' },
      take: 30,
      include: { author: { select: { name: true } }, category: { select: { name: true } } },
    })
    return NextResponse.json({
      updates: updates.map((row) => ({
        id: row.id,
        content: row.content,
        publishedAt: row.publishedAt,
        author: row.author.name,
        category: row.category.name,
      })),
    })
  } catch {
    return NextResponse.json({
      updates: demoLiveUpdates.map((row) => ({
        id: row.id,
        content: row.content,
        publishedAt: new Date(`2026-08-13T${row.time.replace(' ', '')}:00`),
        author: row.author,
        category: row.category,
        pinned: row.pinned ?? false,
      })),
      demo: true,
    })
  }
}
