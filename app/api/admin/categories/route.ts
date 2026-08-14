import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { getUserRole, isStaffRole } from '@/lib/role'

export const dynamic = 'force-dynamic'

const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'Slug must be lowercase with hyphens.' }),
})

/** POST /api/admin/categories — create a category (staff only). */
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

  const parsed = categorySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Please check the form.' },
      { status: 400 }
    )
  }

  try {
    const category = await prisma.category.create({
      data: { name: parsed.data.name, slug: parsed.data.slug },
    })
    return NextResponse.json({ category }, { status: 201 })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'The database is not connected. Add DATABASE_URL and try again.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: 'That slug is already in use.' }, { status: 409 })
  }
}
