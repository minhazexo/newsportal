import type { ReactNode } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { format } from 'date-fns'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { isActiveSubscriberStatus } from '@/lib/paywall'
import { SignOutButton } from '@/components/SignOutButton'
import { PreferenceToggle } from '@/components/PreferenceToggle'
import { CancelSubscriptionButton } from '@/components/CancelSubscriptionButton'
import { PushNotificationsButton } from '@/components/PushNotificationsButton'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Profile · News Portal',
}

type Preferences = Record<string, boolean>

const preferenceDefs: { key: string; label: string; description: string }[] = [
  {
    key: 'breaking',
    label: 'Breaking news alerts',
    description: 'Get notified the moment a major story breaks.',
  },
  {
    key: 'dailyBriefing',
    label: 'The Daily Briefing',
    description: 'A concise digest of the stories that matter, every morning.',
  },
  {
    key: 'weeklyDigest',
    label: 'Weekly digest',
    description: 'A Sunday roundup of the week\u2019s most important reporting.',
  },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="border-b-2 border-rule-black pb-2 font-serif text-xl font-black text-ink">
      {children}
    </h2>
  )
}

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user?.id) {
    redirect(`/auth/signin?callbackUrl=${encodeURIComponent('/profile')}`)
  }

  const user = session.user

  let bookmarks: {
    id: string
    createdAt: Date
    article: { id: string; title: string; slug: string; publishedAt: Date; category: { name: string } }
  }[] = []
  let readings: {
    readAt: Date
    article: { title: string; slug: string; publishedAt: Date }
  }[] = []
  let preferences: Preferences = {}
  let joinedAt: Date | null = null
  let subscription: {
    tier: string
    status: string
    currentPeriodEnd: Date | null
    cancelAtPeriodEnd: boolean
  } | null = null
  let notifications: {
    id: string
    title: string
    body: string | null
    url: string | null
    readAt: Date | null
    createdAt: Date
  }[] = []
  let dbConnected = true

  try {
    const [bookmarkRows, readingRows, userRow, subscriptionRow, notificationRows] = await Promise.all([
      prisma.bookmark.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        include: { article: { include: { category: true } } },
      }),
      prisma.reading.findMany({
        where: { userId: user.id },
        orderBy: { readAt: 'desc' },
        take: 20,
        include: { article: { select: { title: true, slug: true, publishedAt: true } } },
      }),
      prisma.user.findUnique({
        where: { id: user.id },
        select: { createdAt: true, emailPreferences: true },
      }),
      prisma.subscription.findUnique({
        where: { userId: user.id },
        select: {
          tier: true,
          status: true,
          currentPeriodEnd: true,
          cancelAtPeriodEnd: true,
        },
      }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ])
    bookmarks = bookmarkRows
    readings = readingRows
    preferences = (userRow?.emailPreferences ?? {}) as Preferences
    joinedAt = userRow?.createdAt ?? null
    subscription = subscriptionRow
    notifications = notificationRows
  } catch {
    dbConnected = false
  }

  const subscribed = isActiveSubscriberStatus(subscription?.status)

  return (
    <div className="mx-auto max-w-[1000px] py-12">
      {!dbConnected && (
        <div className="mb-8 border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          The database is not connected yet — add <code className="font-bold">DATABASE_URL</code>{' '}
          to see saved articles, reading history, and preferences.
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-6 border-b-[3px] border-rule-black pb-8">
        <div className="flex items-center gap-5">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-link font-serif text-2xl font-bold text-white">
            {initials(user.name ?? user.email ?? 'Reader')}
          </span>
          <div>
            <h1 className="font-serif text-3xl font-black text-ink">{user.name}</h1>
            <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
            {joinedAt && (
              <p className="mt-0.5 text-[12px] text-ink-faint">
                Subscriber since {format(joinedAt, 'MMMM yyyy')}
              </p>
            )}
          </div>
        </div>
        <SignOutButton />
      </div>

      {/* Membership */}
      <section className="mt-10 border border-rule bg-paper-section px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-muted">
              Membership
            </p>
            {dbConnected && subscription ? (
              <div className="mt-2">
                <p className="font-serif text-lg font-bold text-ink">
                  {subscription.tier === 'PREMIUM' ? 'Premium' : 'Digital'} subscriber
                </p>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  Status: {subscription.status}
                  {subscription.currentPeriodEnd &&
                    ` · renews ${format(subscription.currentPeriodEnd, 'MMM d, yyyy')}`}
                  {subscription.cancelAtPeriodEnd && ' · cancels at period end'}
                </p>
              </div>
            ) : (
              <div className="mt-2">
                <p className="font-serif text-lg font-bold text-ink">Free reader</p>
                <p className="mt-0.5 text-[12px] text-ink-muted">
                  5 free articles per month —{' '}
                  <Link href="/subscribe" className="font-bold text-link hover:underline">
                    subscribe for unlimited access
                  </Link>
                  .
                </p>
              </div>
            )}
          </div>
          {dbConnected && subscribed && !subscription?.cancelAtPeriodEnd && (
            <CancelSubscriptionButton />
          )}
        </div>
      </section>

      <div className="mt-10 grid gap-12 lg:grid-cols-2">
        {/* Saved articles */}
        <section>
          <SectionTitle>Saved Articles</SectionTitle>
          {bookmarks.length === 0 ? (
            <p className="mt-4 font-serif text-[15px] text-ink-muted">
              No saved articles yet.{' '}
              <Link href="/" className="font-bold text-link hover:underline">
                Browse the homepage
              </Link>{' '}
              and hit &ldquo;Bookmark&rdquo; on a story.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {bookmarks.map((bookmark) => (
                <li key={bookmark.id} className="border-b border-rule pb-4">
                  <Link href={`/article/${bookmark.article.slug}`} className="group block">
                    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted">
                      {bookmark.article.category.name}
                    </span>
                    <h3 className="mt-1 font-serif text-[17px] font-bold leading-snug text-ink group-hover:underline">
                      {bookmark.article.title}
                    </h3>
                    <p className="mt-1 text-[12px] text-ink-faint">
                      Saved {format(bookmark.createdAt, 'PPp')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Reading history */}
        <section>
          <SectionTitle>Reading History</SectionTitle>
          {readings.length === 0 ? (
            <p className="mt-4 font-serif text-[15px] text-ink-muted">
              Stories you open will appear here so you can pick up where you left off.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {readings.map((reading) => (
                <li key={`${reading.article.slug}-${reading.readAt.getTime()}`} className="border-b border-rule pb-4">
                  <Link href={`/article/${reading.article.slug}`} className="group block">
                    <h3 className="font-serif text-[16px] font-bold leading-snug text-ink group-hover:underline">
                      {reading.article.title}
                    </h3>
                    <p className="mt-1 text-[12px] text-ink-faint">
                      Read {format(reading.readAt, 'PPp')}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Email preferences */}
      <section className="mt-12">
        <SectionTitle>Email Preferences</SectionTitle>
        <div className="mt-4 border-t border-rule">
          {preferenceDefs.map((def) => (
            <PreferenceToggle
              key={def.key}
              preferenceKey={def.key}
              label={def.label}
              description={def.description}
              initial={preferences[def.key] ?? false}
            />
          ))}
        </div>
      </section>

      {/* Notifications */}
      <section className="mt-12">
        <SectionTitle>Notifications</SectionTitle>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-4">
          <p className="font-serif text-[15px] text-ink-muted">
            Breaking news alerts and story updates, right on this device.
          </p>
          <PushNotificationsButton />
        </div>
        {dbConnected && notifications.length > 0 ? (
          <ul className="mt-4 space-y-4">
            {notifications.map((notification) => (
              <li key={notification.id} className="border-b border-rule pb-4">
                <h3 className="font-serif text-[16px] font-bold text-ink">
                  {notification.title}
                </h3>
                {notification.body && (
                  <p className="mt-1 font-serif text-[14px] text-ink-muted">
                    {notification.body}
                  </p>
                )}
                <p className="mt-1 text-[12px] text-ink-faint">
                  {format(notification.createdAt, 'PPp')}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 font-serif text-[15px] text-ink-muted">
            {dbConnected
              ? 'No notifications yet.'
              : 'Notifications will appear here once the database is connected.'}
          </p>
        )}
      </section>
    </div>
  )
}
