import { prisma } from '@/lib/prisma'
import { demoLiveUpdates } from '@/lib/demo'
import { LiveRefresh } from '@/components/LiveRefresh'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Live Updates · News Portal' }

type LiveItem = {
  id: string
  content: string
  time: string
  author: string
  category: string
  pinned?: boolean
}

async function getUpdates(): Promise<LiveItem[]> {
  try {
    const rows = await prisma.liveUpdate.findMany({
      orderBy: { publishedAt: 'desc' },
      take: 30,
      include: { author: { select: { name: true } }, category: { select: { name: true } } },
    })
    return rows.map((row) => ({
      id: row.id,
      content: row.content,
      time: row.publishedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      author: row.author.name,
      category: row.category.name,
    }))
  } catch {
    return demoLiveUpdates
  }
}

export default async function LivePage() {
  const updates = await getUpdates()
  const pinned = updates.filter((u) => u.pinned)
  const rest = updates.filter((u) => !u.pinned)

  return (
    <div className="mx-auto max-w-[860px] px-4 py-12">
      <header className="border-b-[3px] border-rule-black pb-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
          Breaking
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-4xl font-black text-ink">Live Updates</h1>
          <LiveRefresh />
        </div>
        <p className="mt-3 font-serif text-[15px] text-ink-muted">
          Minute-by-minute reporting as stories develop. Timestamps are local time.
        </p>
      </header>

      {pinned.length > 0 && (
        <section className="mt-8 border-l-[3px] border-accent pl-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
            Pinned
          </p>
          {pinned.map((update) => (
            <article key={update.id} className="mt-3 border-b border-rule pb-5">
              <div className="flex items-center gap-2 text-[12px] text-ink-muted">
                <span className="font-bold text-accent">{update.time}</span>
                <span>·</span>
                <span className="font-semibold text-ink">{update.category}</span>
                <span>·</span>
                <span>{update.author}</span>
              </div>
              <p className="mt-2 font-serif text-[18px] font-bold leading-relaxed text-ink">
                {update.content}
              </p>
            </article>
          ))}
        </section>
      )}

      <section className="mt-8 border-l border-rule pl-5">
        {rest.length === 0 && (
          <p className="font-serif text-[15px] text-ink-muted">
            No live updates right now — check back soon.
          </p>
        )}
        {rest.map((update) => (
          <article key={update.id} className="border-b border-rule py-4">
            <div className="flex items-center gap-2 text-[12px] text-ink-muted">
              <span className="font-bold text-ink">{update.time}</span>
              <span>·</span>
              <span>{update.category}</span>
              <span>·</span>
              <span>{update.author}</span>
            </div>
            <p className="mt-1.5 font-serif text-[16px] leading-relaxed text-ink">
              {update.content}
            </p>
          </article>
        ))}
      </section>
    </div>
  )
}
