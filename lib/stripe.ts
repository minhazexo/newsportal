import Stripe from 'stripe'

/**
 * Membership plans. The Stripe Price IDs are read from env so no code
 * changes are needed once prices are created in the Stripe dashboard:
 *   STRIPE_PRICE_DIGITAL  → Digital subscription price id
 *   STRIPE_PRICE_PREMIUM  → Premium subscription price id
 */
export const PLANS = [
  {
    id: 'digital',
    name: 'Digital',
    monthly: '$9',
    blurb: 'Unlimited access on every device, plus the Daily Briefing.',
    features: [
      'Unlimited articles with no paywall',
      'The Daily Briefing newsletter',
      'Save articles & reading history',
      'Breaking news alerts',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    monthly: '$15',
    blurb: 'Everything in Digital, plus subscriber-only stories and early access.',
    features: [
      'Everything in Digital',
      'All subscriber-only articles',
      'Print edition replica, every morning',
      'Early access to live coverage',
    ],
  },
] as const

export type PlanId = (typeof PLANS)[number]['id']

export function priceIdForPlan(planId: PlanId): string | null {
  const key = planId === 'digital' ? 'STRIPE_PRICE_DIGITAL' : 'STRIPE_PRICE_PREMIUM'
  return process.env[key] ?? null
}

/** Lazy Stripe client — null until STRIPE_SECRET_KEY is configured. */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  // apiVersion is omitted so the account's default API version is used.
  return new Stripe(key)
}
