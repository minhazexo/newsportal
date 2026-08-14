import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'
import { rateLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const newsletterSchema = z.object({ email: z.string().email().max(254) })

/** POST /api/newsletter — subscribe an email to the Daily Briefing. */
export async function POST(request: NextRequest) {
  if (!rateLimit('newsletter', 10, 60_000)) {
    return NextResponse.json({ error: 'Too many signups — try again shortly.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = newsletterSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email.toLowerCase().trim() },
      update: {},
      create: { email: parsed.data.email.toLowerCase().trim() },
    })
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'Newsletter signup needs the database to be connected.' },
        { status: 503 }
      )
    }
    return NextResponse.json({ error: 'Could not subscribe — try again.' }, { status: 500 })
  }
}
