import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { getUserRole, isStaffRole } from '@/lib/role'

export const dynamic = 'force-dynamic'

const updateSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  excerpt: z.string().trim().max(500).nullable().optional(),
  content: z.string().trim().min(20).optional(),
  featuredImage: z.string().trim().max(500).nullable().optional(),
  videoUrl: z.string().trim().max(500).nullable().optional(),
  categoryId: z.string().min(1).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']).optional(),
  scheduledAt: z.string().datetime().nullable().optional(),
  isSubscriberOnly: z.boolean().optional(),
  metaTitle: z.string().trim().max(200).nullable().optional(),
  metaDescription: z.string().trim().max(300).nullable().optional(),
})

async function requireStaff() {
  const session = await auth()
  if (!session?.user?.id) return null
  const role = await getUserRole()
  if (!isStaffRole(role)) return null
  return session
}

/** PUT /api/admin/articles/[id] — update an article (staff only). */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireStaff()
  if (!session) {
    return NextResponse.json({ error: 'Staff access required.' }, { status: 403 })
  }
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Please check the form.' },
      { status: 400 }
    )
  }

  try {
    const data = parsed.data
    const existing = await prisma.article.findUnique({ where: { id }, select: { id: true } })
    if (!existing) {
      return NextResponse.json({ error: 'Article not found.' }, { status: 404 })
    }

    const article = await prisma.article.update({
      where: { id },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.slug !== undefined && { slug: data.slug }),
        ...(data.excerpt !== undefined && { excerpt: data.excerpt }),
        ...(data.content !== undefined && { content: data.content }),
        ...(data.featuredImage !== undefined && { featuredImage: data.featuredImage, ogImage: data.featuredImage }),
        ...(data.videoUrl !== undefined && { videoUrl: data.videoUrl }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.scheduledAt !== undefined && { scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null }),
        ...(data.isSubscriberOnly !== undefined && { isSubscriberOnly: data.isSubscriberOnly }),
        ...(data.metaTitle !== undefined && { metaTitle: data.metaTitle }),
        ...(data.metaDescription !== undefined && { metaDescription: data.metaDescription }),
        ...(data.tags !== undefined && {
          tags: {
            set: [],
            connectOrCreate: data.tags.map((tag) => {
              const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
              return { where: { slug }, create: { name: tag, slug } }
            }),
          },
        }),
      },
    })
    return NextResponse.json({ article })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'The database is not connected. Add DATABASE_URL and try again.' },
        { status: 503 }
      )
    }
    const message = error instanceof Error ? error.message : ''
    if (message.includes('Unique constraint')) {
      return NextResponse.json({ error: 'That slug is already in use.' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Could not update the article.' }, { status: 500 })
  }
}

/** DELETE /api/admin/articles/[id] — delete an article (staff only). */
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireStaff()
  if (!session) {
    return NextResponse.json({ error: 'Staff access required.' }, { status: 403 })
  }
  const { id } = await params

  try {
    await prisma.article.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'The database is not connected.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: 'Could not delete the article.' }, { status: 500 })
  }
}
