import type { ReactNode } from 'react'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PLANS } from '@/lib/stripe'
import { isActiveSubscriberStatus } from '@/lib/paywall'
import { SubscribeButton } from '@/components/SubscribeButton'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Subscribe · News Portal',
}

const faqs: { q: string; a: string }[] = [
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Subscriptions renew monthly and you can cancel at any time from your profile — you\u2019ll keep access until the end of your billing period.',
  },
  {
    q: 'What does \u201cunlimited\u201d really mean?',
    a: 'No meter, no paywall, no limits. Read as many articles as you like on any device, including subscriber-only stories on Premium.',
  },
  {
    q: 'Do you sell reader data?',
    a: 'Never. News Portal is reader-funded: your data funds the newsroom, not advertisers.',
  },
]

function Benefit({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-rule pt-4">
      <h3 className="font-serif text-[17px] font-bold text-ink">{title}</h3>
      <p className="mt-1.5 font-serif text-[14px] leading-relaxed text-ink-muted">{children}</p>
    </div>
  )
}

export default async function SubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>
}) {
  const { success } = await searchParams

  const session = await auth()
  let subscription: { tier: string; status: string; currentPeriodEnd: Date | null } | null = null
  try {
    const row = await prisma.subscription.findUnique({
      where: { userId: session?.user?.id ?? '__none__' },
      select: { tier: true, status: true, currentPeriodEnd: true },
    })
    subscription = row
  } catch {
    subscription = null
  }
  const subscriber = isActiveSubscriberStatus(subscription?.status)

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-14">
      {success && (
        <div className="mb-10 border border-link/40 bg-link/5 px-5 py-4 text-[14px] text-link">
          Welcome to News Portal! Your subscription is active — enjoy unlimited access.
        </div>
      )}

      {/* Header */}
      <header className="border-b-[3px] border-rule-black pb-10 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
          Membership
        </p>
        <h1 className="mx-auto mt-4 max-w-2xl font-serif text-4xl font-black leading-tight text-ink md:text-5xl">
          Independent journalism, funded by readers.
        </h1>
        <p className="mx-auto mt-4 max-w-xl font-serif text-[17px] leading-relaxed text-ink-muted">
          No paywalls, no ads chasing your attention. A subscription keeps the newsroom
          reporting the stories that matter.
        </p>
        {subscriber ? (
          <div className="mx-auto mt-8 max-w-md border border-rule bg-paper-section px-5 py-4 text-[14px] text-ink">
            You&rsquo;re subscribed to <strong>{subscription?.tier ?? 'Digital'}</strong>.{' '}
            <Link href="/profile" className="font-bold text-link hover:underline">
              Manage from your profile
            </Link>
            .
          </div>
        ) : (
          <p className="mt-6 text-[13px] text-ink-faint">
            Start with 5 free articles a month — no card required.
          </p>
        )}
      </header>

      {/* Tier cards */}
      <section className="mt-12 grid gap-6 md:grid-cols-2">
        {PLANS.map((plan, index) => {
          const featured = index === 1
          return (
            <div
              key={plan.id}
              className={`flex flex-col border ${
                featured ? 'border-ink bg-paper-section' : 'border-rule bg-paper'
              } p-8`}
            >
              {featured && (
                <span className="mb-3 self-start bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                  Most popular
                </span>
              )}
              <h2 className="font-serif text-2xl font-black text-ink">{plan.name}</h2>
              <p className="mt-1">
                <span className="font-serif text-4xl font-black text-ink">{plan.monthly}</span>
                <span className="text-[13px] text-ink-muted"> / month</span>
              </p>
              <p className="mt-3 font-serif text-[14px] leading-relaxed text-ink-muted">
                {plan.blurb}
              </p>
              <ul className="mt-6 flex-1 space-y-2.5 border-t border-rule pt-6">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-[14px] text-ink">
                    <svg
                      className="mt-1 shrink-0 text-link"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <SubscribeButton plan={plan.id} className="w-full">
                  {subscriber ? 'Switch plan' : `Subscribe · ${plan.monthly}/mo`}
                </SubscribeButton>
                <p className="mt-2 text-center text-[11px] text-ink-faint">
                  Billed monthly via Stripe. Cancel anytime.
                </p>
              </div>
            </div>
          )
        })}
      </section>

      {/* Why subscribe */}
      <section className="mt-16">
        <h2 className="border-b-[3px] border-rule-black pb-2 font-serif text-xl font-black text-ink">
          What your subscription supports
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <Benefit title="Original reporting">
            Correspondents in the field, data desks, and editors fact-checking every word —
            none of it is possible on ad revenue alone.
          </Benefit>
          <Benefit title="A paywall-free reading experience">
            Unlimited articles, clean layouts, and no sponsored content masquerading as news.
          </Benefit>
          <Benefit title="A newsroom for the long term">
            Subscribers give us the independence to hold power to account, year after year.
          </Benefit>
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-16">
        <h2 className="border-b-[3px] border-rule-black pb-2 font-serif text-xl font-black text-ink">
          Frequently asked questions
        </h2>
        <dl className="mt-6 divide-y divide-rule">
          {faqs.map((faq) => (
            <div key={faq.q} className="py-5">
              <dt className="font-serif text-[16px] font-bold text-ink">{faq.q}</dt>
              <dd className="mt-1.5 font-serif text-[14px] leading-relaxed text-ink-muted">
                {faq.a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}
