import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(500),
  p256dh: z.string().max(500).optional(),
  auth: z.string().max(500).optional(),
})

/**
 * POST /api/notifications/subscribe — persists a web-push subscription.
 * Requires NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY (client) and
 * WEB_PUSH_VAPID_PRIVATE_KEY (server) to be configured for real pushes.
 */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
  }

  if (!process.env.WEB_PUSH_VAPID_PRIVATE_KEY) {
    return NextResponse.json(
      {
        error:
          'Web push is not configured yet. Add WEB_PUSH_VAPID_PRIVATE_KEY and NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY to enable it.',
      },
      { status: 503 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = subscriptionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid push subscription.' }, { status: 400 })
  }

  try {
    await prisma.pushSubscription.upsert({
      where: { endpoint: parsed.data.endpoint },
      update: { p256dh: parsed.data.p256dh, auth: parsed.data.auth },
      create: {
        userId: session.user.id,
        endpoint: parsed.data.endpoint,
        p256dh: parsed.data.p256dh,
        auth: parsed.data.auth,
      },
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'Notifications need the database to be connected.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: 'Could not save the subscription.' }, { status: 500 })
  }
}
