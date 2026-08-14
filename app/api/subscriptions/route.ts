import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isActiveSubscriberStatus } from '@/lib/paywall'

export const dynamic = 'force-dynamic'

/** GET /api/subscriptions — current membership status for the signed-in user. */
export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ subscriber: false, signedIn: false, subscription: null })
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    })
    const subscriber = isActiveSubscriberStatus(subscription?.status)
    return Response.json({
      subscriber,
      signedIn: true,
      subscription: subscription
        ? {
            tier: subscription.tier,
            status: subscription.status,
            currentPeriodEnd: subscription.currentPeriodEnd,
            cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
          }
        : null,
    })
  } catch {
    // Database not reachable — treat as a free reader.
    return Response.json({ subscriber: false, signedIn: true, subscription: null })
  }
}
