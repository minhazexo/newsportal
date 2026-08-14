import { cookies } from 'next/headers'

/** Free articles a non-subscriber can read per calendar month. */
export const FREE_ARTICLE_LIMIT = 5

export const QUOTA_COOKIE = 'np_quota'

export function monthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export type Quota = { month: string; count: number }

export function isActiveSubscriberStatus(status: string | null | undefined) {
  return status === 'active' || status === 'trialing'
}

/** Reads how many free articles this visitor has used this month. */
export async function getQuotaUsed(): Promise<number> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(QUOTA_COOKIE)?.value
  if (!raw) return 0
  try {
    const quota = JSON.parse(raw) as Quota
    if (quota.month !== monthKey()) return 0
    return typeof quota.count === 'number' ? quota.count : 0
  } catch {
    return 0
  }
}
