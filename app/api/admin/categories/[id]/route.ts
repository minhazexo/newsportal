import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { getUserRole, isStaffRole } from '@/lib/role'

export const dynamic = 'force-dynamic'

/** DELETE /api/admin/categories/[id] — delete a category (staff only). */
export async function DELETE(
  _request: NextRequest,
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

  try {
    const used = await prisma.article.count({ where: { categoryId: id } })
    if (used > 0) {
      return NextResponse.json(
        { error: `This category still has ${used} article${used === 1 ? '' : 's'} — move them first.` },
        { status: 409 }
      )
    }
    await prisma.category.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json({ error: 'The database is not connected.' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Could not delete the category.' }, { status: 500 })
  }
}
