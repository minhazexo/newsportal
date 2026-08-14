import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

/** POST /api/subscriptions/cancel — cancels the subscription at period end. */
export async function POST() {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'You must be signed in.' }, { status: 401 })
  }

  const stripe = getStripe()
  if (!stripe) {
    return Response.json(
      { error: 'Payments are not configured yet. Add STRIPE_SECRET_KEY to enable billing.' },
      { status: 503 }
    )
  }

  try {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
    })
    if (!subscription?.stripeSubscriptionId) {
      return Response.json({ error: 'You do not have an active subscription.' }, { status: 404 })
    }

    await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
      cancel_at_period_end: true,
    })
    await prisma.subscription.update({
      where: { userId: session.user.id },
      data: { cancelAtPeriodEnd: true },
    })

    return Response.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return Response.json({ error: `Could not cancel: ${message}` }, { status: 500 })
  }
}
