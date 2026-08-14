import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getStripe, PLANS, priceIdForPlan, type PlanId } from '@/lib/stripe'

export const dynamic = 'force-dynamic'

/**
 * POST /api/subscriptions/checkout
 * Body: { plan: "digital" | "premium" }
 * Creates a Stripe Checkout session for the signed-in user.
 */
export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return Response.json({ error: 'You must be signed in to subscribe.' }, { status: 401 })
  }

  let planId: PlanId = 'digital'
  try {
    const body = (await request.json()) as { plan?: string }
    if (PLANS.some((plan) => plan.id === body.plan)) planId = body.plan as PlanId
  } catch {
    // default to digital
  }

  const stripe = getStripe()
  if (!stripe) {
    return Response.json(
      {
        error:
          'Payments are not configured yet. Add STRIPE_SECRET_KEY to enable checkout.',
      },
      { status: 503 }
    )
  }

  const priceId = priceIdForPlan(planId)
  if (!priceId) {
    return Response.json(
      {
        error: `No Stripe price configured for the ${planId} plan. Add ${
          planId === 'digital' ? 'STRIPE_PRICE_DIGITAL' : 'STRIPE_PRICE_PREMIUM'
        } and try again.`,
      },
      { status: 503 }
    )
  }

  try {
    // Reuse an existing Stripe customer if the user already has one.
    const existing = await prisma.subscription.findUnique({
      where: { userId: session.user.id },
      select: { stripeCustomerId: true },
    })

    let customerId = existing?.stripeCustomerId ?? null
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: session.user.email ?? undefined,
        name: session.user.name ?? undefined,
        metadata: { userId: session.user.id },
      })
      customerId = customer.id
    }

    const origin = new URL(request.url).origin
    const checkout = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      metadata: { userId: session.user.id, planId },
      success_url: `${origin}/subscribe?success=1`,
      cancel_url: `${origin}/subscribe`,
      allow_promotion_codes: true,
    })

    if (!checkout.url) {
      return Response.json({ error: 'Could not start checkout.' }, { status: 500 })
    }
    return Response.json({ url: checkout.url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return Response.json({ error: `Checkout failed: ${message}` }, { status: 500 })
  }
}
