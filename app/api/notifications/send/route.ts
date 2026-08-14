import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getUserRole, isStaffRole } from '@/lib/role'

export const dynamic = 'force-dynamic'

const sendSchema = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().max(500).optional(),
  url: z.string().max(300).optional(),
})

/** POST /api/notifications/send — staff-only broadcast (in-app feed). */
export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
  }
  const role = await getUserRole()
  if (!isStaffRole(role)) {
    return NextResponse.json({ error: 'Staff access required.' }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = sendSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Title is required.' }, { status: 400 })
  }

  try {
    const users = await prisma.user.findMany({ select: { id: true } })
    if (users.length > 0) {
      await prisma.notification.createMany({
        data: users.map((user) => ({
          userId: user.id,
          title: parsed.data.title,
          body: parsed.data.body,
          url: parsed.data.url,
        })),
      })
    }
    return NextResponse.json({ ok: true, recipients: users.length })
  } catch {
    return NextResponse.json(
      { error: 'Could not send — is the database connected?' },
      { status: 500 }
    )
  }
}
