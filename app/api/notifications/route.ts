import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

/** GET /api/notifications — the signed-in user's notification feed. */
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
  }

  try {
    const [notifications, unread] = await Promise.all([
      prisma.notification.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      prisma.notification.count({
        where: { userId: session.user.id, readAt: null },
      }),
    ])
    return NextResponse.json({ notifications, unread })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'Notifications need the database to be connected.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ notifications: [], unread: 0 })
  }
}
