import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { getUserRole, isStaffRole } from '@/lib/role'

export const dynamic = 'force-dynamic'

const moderateSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
})

/** PATCH /api/admin/comments/[id] — approve or reject a comment (staff only). */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'You must be signed in.' }, { status: 401 })
  }
  const role = await getUserRole()
  if (!isStaffRole(role)) {
    return NextResponse.json({ error: 'Staff access required.' }, { status: 403 })
  }
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = moderateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 })
  }

  try {
    const comment = await prisma.comment.update({
      where: { id },
      data: { status: parsed.data.status },
    })
    return NextResponse.json({ comment })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json({ error: 'The database is not connected.' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Comment not found.' }, { status: 404 })
  }
}
