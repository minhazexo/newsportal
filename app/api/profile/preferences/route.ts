import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma, isDatabaseUnavailable } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

type Preferences = Record<string, boolean>

export async function PUT(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
    }

    const body = (await request.json()) as { key?: string; value?: boolean }
    const key = body.key
    if (!key || typeof body.value !== 'boolean') {
      return NextResponse.json({ error: 'Invalid preference' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { emailPreferences: true },
    })

    const preferences: Preferences = (user?.emailPreferences ?? {}) as Preferences
    preferences[key] = body.value

    await prisma.user.update({
      where: { id: session.user.id },
      data: { emailPreferences: preferences },
    })

    return NextResponse.json({ preferences })
  } catch (error) {
    if (isDatabaseUnavailable(error)) {
      return NextResponse.json(
        { error: 'The database is not connected. Add DATABASE_URL and try again.' },
        { status: 500 }
      )
    }
    return NextResponse.json({ error: 'Could not update preferences' }, { status: 500 })
  }
}
