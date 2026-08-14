import { cookies } from 'next/headers'
import { FREE_ARTICLE_LIMIT, QUOTA_COOKIE, monthKey, type Quota } from '@/lib/paywall'

export const dynamic = 'force-dynamic'

/**
 * POST /api/paywall/view
 * Body: { slug: string }
 * Counts one free article view per slug per month for non-subscribers.
 * The count lives in an httpOnly cookie so it works without a database.
 */
export async function POST(request: Request) {
  let slug = ''
  try {
    const body = (await request.json()) as { slug?: string }
    slug = body.slug ?? ''
  } catch {
    // fall through to 400 below
  }
  if (!slug) {
    return Response.json({ ok: false, error: 'slug required' }, { status: 400 })
  }

  const cookieStore = await cookies()

  const viewedKey = `np_viewed_${slug}`
  if (cookieStore.get(viewedKey)) {
    return Response.json({ ok: true, counted: false })
  }

  let quota: Quota = { month: monthKey(), count: 0 }
  try {
    const raw = cookieStore.get(QUOTA_COOKIE)?.value
    if (raw) quota = JSON.parse(raw) as Quota
  } catch {
    quota = { month: monthKey(), count: 0 }
  }

  if (quota.month !== monthKey()) {
    quota = { month: monthKey(), count: 0 }
  }
  quota.count += 1

  cookieStore.set(QUOTA_COOKIE, JSON.stringify(quota), {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 45, // ~6 weeks, covers a calendar month
    path: '/',
  })
  cookieStore.set(viewedKey, '1', {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 45,
    path: '/',
  })

  return Response.json({ ok: true, counted: true, count: quota.count, limit: FREE_ARTICLE_LIMIT })
}
