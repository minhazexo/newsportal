import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const articles = await prisma.liveUpdate.findMany({
      orderBy: { publishedAt: 'desc' },
      take: 20,
      include: { author: true, category: true }
    })

    return NextResponse.json({ articles })
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch live updates' },
      { status: 500 }
    )
  }
}