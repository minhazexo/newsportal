import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import Image from 'next/image'
import { AutoPlayVideo } from '@/components/AutoPlayVideo'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const article = await prisma.article.findUnique({
    where: { slug: params.slug },
    include: {
      author: true,
      category: true,
      tags: true,
    },
  })

  if (!article) {
    notFound()
  }

  // Fetch related articles (same category, exclude current)
  const related = await prisma.article.findMany({
    where: {
      categoryId: article.categoryId,
      NOT: { id: article.id },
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

  return (
    <article className="prose-lg mx-auto py-12">
      <header className="mb-8">
        <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
        <div className="flex flex-col md:flex-row items-start gap-4 text-sm text-gray-500 mb-6">
          <time dateTime={article.publishedAt.toISOString()}>
            {format(article.publishedAt, 'PPpp')}{' '}
          </time>
          <span className="mx-2">•</span>
          <span>{article.author.name}</span>
          <span className="mx-2">•</span>
          <a href={`/category/${article.category.slug}`} className="hover:underline">
            {article.category.name}
          </a>
          {article.tags.map((tag) => (
            <span key={tag.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100">
              {tag.name}
            </span>
          ))}
        </div>
      </header>

      {/* Featured Media */}
      {article.featuredImage && (
        <figure className="mb-6">
          <Image
            src={article.featuredImage}
            alt={article.title}
            width={1200}
            height={630}
            className="rounded-lg"
          />
          <figcaption className="mt-2 text-center text-xs text-gray-500">
            {/* Caption could be stored separately */}
          </figcaption>
        </figure>
      )}

      {article.videoUrl && (
        <div className="mb-6">
          <AutoPlayVideo
            src={article.videoUrl}
            poster={article.featuredImage}
            className="rounded-lg"
          />
        </div>
      )}

      {/* Article Content */}
      <div className="prose lg:prose-xl mx-auto">
        {/* Simple markdown-like rendering - in reality you'd use a rich text renderer */}
        <p>{article.content}</p>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Related Stories</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.id}
                href={`/article/${rel.slug}`}
                className="group hover:shadow-md transition-shadow"
              >
                <article className="border border-gray-100 rounded-lg overflow-hidden">
                  {rel.featuredImage && (
                    <Image
                      src={rel.featuredImage}
                      alt={rel.title}
                      width={400}
                      height={250}
                      className="object-cover w-full h-48"
                    />
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">{rel.title}</h3>
                    <p className="text-sm text-gray-500">
                      {rel.category.name} • {format(rel.publishedAt, 'PPp')}
                    </p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Share Bar (sticky on mobile) */}
      <div className="mt-12 hidden md:block">
        <div className="flex justify-center space-x-4 text-gray-500 hover:text-gray-700">
          <button
            className="p-2 rounded hover:bg-gray-100"
            aria-label="Share on Twitter"
          >
            �� 🐦
          </button>
          <button
            className="p-2 rounded hover:bg-gray-100"
            aria-label="Share on Facebook"
          >
            �� 👍
          </button>
          <button
            className="p-2 rounded hover:bg-gray-100"
            aria-label="Copy link"
          >
            �� 🔗
          </button>
          <button
            className="p-2 rounded hover:bg-gray-100"
            aria-label="Bookmark"
          >
            �� 🔖
          </button>
        </div>
      </div>
    </article>
  )
}