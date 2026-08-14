import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { getUserRole, isStaffRole } from '@/lib/role'

export const dynamic = 'force-dynamic'

const articleSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().min(3).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lowercase with hyphens (e.g. my-story-title)',
  }),
  excerpt: z.string().trim().max(500).optional().nullable(),
  content: z.string().trim().min(20),
  featuredImage: z.string().trim().max(500).optional().nullable(),
  videoUrl: z.string().trim().max(500).optional().nullable(),
  categoryId: z.string().min(1),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  status: z.enum(['DRAFT', 'PUBLISHED', 'SCHEDULED']).default('DRAFT'),
  scheduledAt: z.string().datetime().optional().nullable(),
  isSubscriberOnly: z.boolean().default(false),
  metaTitle: z.string().trim().max(200).optional().nullable(),
  metaDescription: z.string().trim().max(300).optional().nullable(),
})

/** POST /api/admin/articles — create an article (staff only). */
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

  const parsed = articleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.errors[0]?.message ?? 'Please check the form.' },
      { status: 400 }
    )
  }

  try {
    const data = parsed.data
    const article = await prisma.article.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt ?? null,
        content: data.content,
        featuredImage: data.featuredImage ?? null,
        videoUrl: data.videoUrl ?? null,
        ogImage: data.featuredImage ?? null,
        status: data.status,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        isSubscriberOnly: data.isSubscriberOnly,
        metaTitle: data.metaTitle ?? null,
        metaDescription: data.metaDescription ?? null,
        publishedAt: data.status === 'PUBLISHED' ? new Date() : new Date(),
        authorId: session.user.id,
        categoryId: data.categoryId,
        tags: {
          connectOrCreate: data.tags.map((tag) => {
            const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
            return { where: { slug }, create: { name: tag, slug } }
          }),
        },
      },
    })
    return NextResponse.json({ article }, { status: 201 })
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
    return NextResponse.json({ error: 'Could not create the article.' }, { status: 500 })
  }
}
