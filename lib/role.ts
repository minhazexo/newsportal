import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const STAFF_ROLES = ['ADMIN', 'EDITOR', 'AUTHOR'] as const
export type StaffRole = (typeof STAFF_ROLES)[number]

export function isStaffRole(role: string | null | undefined): role is StaffRole {
  return STAFF_ROLES.includes(role as StaffRole)
}

/**
 * Returns the signed-in user's role, or null when unauthenticated.
 * Gracefully returns null when the database is unreachable.
 */
export async function getUserRole(): Promise<string | null> {
  const session = await auth()
  if (!session?.user?.id) return null
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    })
    return user?.role ?? null
  } catch {
    return null
  }
}

export function redirectUrlForRole(role: string | null): string | null {
  if (!role) return '/auth/signin?callbackUrl=' + encodeURIComponent('/admin')
  if (!isStaffRole(role)) return '/?forbidden=1'
  return null
}
