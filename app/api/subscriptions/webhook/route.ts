import { getStripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

/**
 * POST /api/subscriptions/webhook
 * Keeps the Subscription table in sync with Stripe billing events.
 * No-ops gracefully when Stripe or the webhook secret is not configured.
 */
export async function POST(request: Request) {
  const stripe = getStripe()
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!stripe || !secret) {
    // Billing not configured yet — nothing to reconcile.
    return Response.json({ received: true })
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) {
    return Response.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event: import('stripe').Stripe.Event
  try {
    const body = await request.text()
    event = stripe.webhooks.constructEvent(body, signature, secret)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid signature'
    return Response.json({ error: `Webhook error: ${message}` }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const checkout = event.data.object
        const userId = checkout.metadata?.userId
        const planId = checkout.metadata?.planId
        if (userId && typeof checkout.subscription === 'string') {
          const sub = await stripe.subscriptions.retrieve(checkout.subscription)
          const customerId = typeof checkout.customer === 'string' ? checkout.customer : null
          await prisma.subscription.upsert({
            where: { userId },
            update: {
              tier: planId === 'premium' ? 'PREMIUM' : 'DIGITAL',
              status: sub.status,
              stripeCustomerId: customerId,
              stripeSubscriptionId: sub.id,
              currentPeriodEnd: sub.current_period_end
                ? new Date(sub.current_period_end * 1000)
                : null,
              cancelAtPeriodEnd: sub.cancel_at_period_end,
            },
            create: {
              userId,
              tier: planId === 'premium' ? 'PREMIUM' : 'DIGITAL',
              status: sub.status,
              stripeCustomerId: customerId,
              stripeSubscriptionId: sub.id,
              currentPeriodEnd: sub.current_period_end
                ? new Date(sub.current_period_end * 1000)
                : null,
              cancelAtPeriodEnd: sub.cancel_at_period_end,
            },
          })
        }
        break
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object
        if (subscription.metadata?.userId) {
          await prisma.subscription.upsert({
            where: { userId: subscription.metadata.userId },
            update: {
              status: subscription.status,
              currentPeriodEnd: subscription.current_period_end
                ? new Date(subscription.current_period_end * 1000)
                : null,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
            },
            create: {
              userId: subscription.metadata.userId,
              status: subscription.status,
              stripeSubscriptionId: subscription.id,
              currentPeriodEnd: subscription.current_period_end
                ? new Date(subscription.current_period_end * 1000)
                : null,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
            },
          })
        } else if (typeof subscription.customer === 'string') {
          await prisma.subscription.updateMany({
            where: { stripeCustomerId: subscription.customer },
            data: {
              status: subscription.status,
              currentPeriodEnd: subscription.current_period_end
                ? new Date(subscription.current_period_end * 1000)
                : null,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
            },
          })
        }
        break
      }
    }
  } catch {
    // Database unreachable — webhook acknowledged, reconcile on next event.
  }

  return Response.json({ received: true })
}
