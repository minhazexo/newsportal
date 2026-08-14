import { cache } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { getDemoRelated, getDemoStory } from '@/lib/demo'
import {
  FREE_ARTICLE_LIMIT,
  getQuotaUsed,
  isActiveSubscriberStatus,
} from '@/lib/paywall'
import { AutoPlayVideo } from '@/components/AutoPlayVideo'
import { PaywallGate } from '@/components/PaywallGate'
import { ReadingProgress } from '@/components/ReadingProgress'
import { TextToSpeechButton } from '@/components/TextToSpeechButton'
import { BookmarkButton } from '@/components/BookmarkButton'
import { ArticleShareBar } from '@/components/ArticleShareBar'
import { CommentSection } from '@/components/CommentSection'

export const dynamic = 'force-dynamic'

type ArticleView = {
  id: string
  category: { name: string }
  title: string
  author: { name: string }
  publishedAt: Date
  readTime: number
  tags: { id: string; name: string }[]
  videoUrl: string | null
  featuredImage: string | null
  content: string
  isSubscriberOnly: boolean
}

type RelatedView = {
  id: string
  title: string
  slug: string
  featuredImage: string | null
  publishedAt: Date
  categoryName: string
}

type ArticleBundle = { article: ArticleView; related: RelatedView[] }

/* ─── Database path ────────────────────────────────────────── */

const getArticleBundle = cache(async (slug: string): Promise<ArticleBundle | null> => {
  try {
    const article = await prisma.article.findUnique({
      where: { slug },
      include: { author: true, category: true, tags: true },
    })

    if (!article) return null

    const related = await prisma.article.findMany({
      where: {
        categoryId: article.categoryId,
        NOT: { id: article.id },
        status: 'PUBLISHED',
      },
      take: 3,
      orderBy: { publishedAt: 'desc' },
      select: {
        id: true,
        title: true,
        slug: true,
        featuredImage: true,
        publishedAt: true,
        category: { select: { name: true } },
      },
    })

    return {
      article: {
        id: article.id,
        category: { name: article.category.name },
        title: article.title,
        author: { name: article.author.name },
        publishedAt: article.publishedAt,
        readTime: article.readTime,
        tags: article.tags.map((tag) => ({ id: tag.id, name: tag.name })),
        videoUrl: article.videoUrl,
        featuredImage: article.featuredImage,
        content: article.content,
        isSubscriberOnly: article.isSubscriberOnly,
      },
      related: related.map((rel) => ({
        id: rel.id,
        title: rel.title,
        slug: rel.slug,
        featuredImage: rel.featuredImage,
        publishedAt: rel.publishedAt,
        categoryName: rel.category.name,
      })),
    }
  } catch {
    return null
  }
})

/* ─── Demo path (shown until a database is seeded) ─────────── */

function demoBundle(slug: string): ArticleBundle | null {
  const story = getDemoStory(slug)
  if (!story) return null

  return {
    article: {
      id: story.id,
      category: { name: story.category },
      title: story.title,
      author: { name: story.author },
      publishedAt: new Date(story.date),
      readTime: story.readTime,
      tags: story.tags.map((name) => ({ id: name, name })),
      videoUrl: null,
      featuredImage: story.image,
      content: story.content,
      isSubscriberOnly: story.subscriberOnly ?? false,
    },
    related: getDemoRelated(slug).map((s) => ({
      id: s.id,
      title: s.title,
      slug: s.slug,
      featuredImage: s.image,
      publishedAt: new Date(s.date),
      categoryName: s.category,
    })),
  }
}

async function loadBundle(slug: string): Promise<ArticleBundle | null> {
  return demoBundle(slug) ?? (await getArticleBundle(slug))
}

/* ─── Metadata ─────────────────────────────────────────────── */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const data = await loadBundle(slug)
  if (!data) return { title: 'Article not found · News Portal' }

  const { article } = data
  const description =
    article.content.length > 160
      ? `${article.content.slice(0, 160)}…`
      : article.content

  return {
    title: `${article.title} · News Portal`,
    description,
    openGraph: {
      title: article.title,
      description,
      type: 'article',
      publishedTime: article.publishedAt.toISOString(),
      authors: [article.author.name],
      section: article.category.name,
      tags: article.tags.map((tag) => tag.name),
      images: article.featuredImage ? [article.featuredImage] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description,
      images: article.featuredImage ? [article.featuredImage] : undefined,
    },
  }
}

/* ─── Page ─────────────────────────────────────────────────── */

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const data = await loadBundle(slug)
  if (!data) {
    notFound()
  }

  const { article, related } = data

  const session = await auth()

  // Record reading history for signed-in users (real articles only).
  if (session?.user?.id && !article.id.startsWith('demo-')) {
    prisma.reading
      .upsert({
        where: { userId_articleId: { userId: session.user.id, articleId: article.id } },
        update: { readAt: new Date() },
        create: { userId: session.user.id, articleId: article.id },
      })
      .catch(() => {})
  }

  // Paywall state: subscribers pass through, everyone else has a monthly meter.
  let subscriber = false
  if (session?.user?.id) {
    try {
      const subscription = await prisma.subscription.findUnique({
        where: { userId: session.user.id },
        select: { status: true },
      })
      subscriber = isActiveSubscriberStatus(subscription?.status)
    } catch {
      subscriber = false
    }
  }
  const quotaUsed = await getQuotaUsed()
  const initiallyBlocked =
    !subscriber && (article.isSubscriberOnly || quotaUsed >= FREE_ARTICLE_LIMIT)
  const paragraphs = article.content.split('\n\n')
  const teaser = paragraphs.slice(0, 2)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    datePublished: article.publishedAt.toISOString(),
    dateModified: article.publishedAt.toISOString(),
    author: [{ '@type': 'Person', name: article.author.name }],
    publisher: { '@type': 'Organization', name: 'News Portal' },
    image: article.featuredImage ?? undefined,
    articleSection: article.category.name,
    keywords: article.tags.map((tag) => tag.name).join(', '),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ReadingProgress />
      <article className="mx-auto max-w-3xl">
        <header className="mb-8">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-[0.15em] text-accent">
              {article.category.name}
            </span>
            {article.isSubscriberOnly && !subscriber && (
              <span className="border border-accent/50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-accent">
                Subscriber-only
              </span>
            )}
          </span>
          <h1 className="mt-3 font-serif text-4xl font-black leading-tight text-ink md:text-5xl">
            {article.title}
          </h1>
          <div className="mt-5 flex flex-col gap-2 text-sm text-ink-muted md:flex-row md:items-center">
            <span>
              By <span className="font-semibold text-ink">{article.author.name}</span>
            </span>
            <span className="hidden md:inline">•</span>
            <time dateTime={article.publishedAt.toISOString()}>
              {format(article.publishedAt, 'PPpp')}
            </time>
            <span className="hidden md:inline">•</span>
            <span>{Math.max(1, Math.round(article.readTime))} min read</span>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {!initiallyBlocked && (
              <TextToSpeechButton title={article.title} text={article.content} />
            )}
            <BookmarkButton articleId={article.id} />
          </div>
          {article.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center rounded-full bg-paper-section px-2.5 py-0.5 text-xs font-medium text-ink-muted"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Featured media */}
        {article.videoUrl && (
          <div className="mb-6">
            <AutoPlayVideo
              src={article.videoUrl}
              poster={article.featuredImage ?? undefined}
              className="rounded-lg"
            />
          </div>
        )}
        {!article.videoUrl && article.featuredImage && (
          <figure className="mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote images */}
            <img
              src={article.featuredImage}
              alt={article.title}
              className="aspect-[16/9] w-full rounded-lg object-cover"
            />
          </figure>
        )}

        {/* Article content — metered paywall gate */}
        <PaywallGate
          slug={slug}
          subscriber={subscriber}
          signedIn={!!session?.user?.id}
          initiallyBlocked={initiallyBlocked}
          quotaUsed={quotaUsed}
          limit={FREE_ARTICLE_LIMIT}
          teaser={teaser}
        >
          {/* Content is only passed to the client when the reader has quota left —
              blocked readers never receive the body, even in the RSC payload. */}
          {initiallyBlocked ? null : (
            <div className="space-y-5 font-serif text-[19px] leading-[1.7] text-ink">
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          )}
        </PaywallGate>

        {/* Related stories */}
        {related.length > 0 && (
          <section className="mt-12 border-t border-rule pt-8">
            <h2 className="mb-6 font-serif text-2xl font-black text-ink">Related Stories</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {related.map((rel) => (
                <Link key={rel.id} href={`/article/${rel.slug}`} className="group block">
                  {rel.featuredImage ? (
                    // eslint-disable-next-line @next/next/no-img-element -- remote images
                    <img
                      src={rel.featuredImage}
                      alt={rel.title}
                      className="aspect-[16/10] w-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="aspect-[16/10] w-full rounded-lg bg-gradient-to-br from-paper-section to-rule" />
                  )}
                  <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink group-hover:underline">
                    {rel.title}
                  </h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    {rel.categoryName} • {format(rel.publishedAt, 'PPp')}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Comments */}
        <CommentSection articleId={article.id} demo={article.id.startsWith('demo-')} />

        {/* Share bar */}
        <ArticleShareBar title={article.title} slug={slug} />
      </article>
    </>
  )
}
