import { Metadata } from 'next'
import { Head } from 'next/
components'
import { LayoutDocument } from '@/app/layout'
import { ArticleCard } from '@/components/ArticleCard'
import { SearchBar } from '@/components/SearchBar'
import { CategoryFilter } from '@/components/CategoryFilter'
import { AuthorSelector } from '@/components/AuthorSelector'

export default function HomePage() {
  return (
    <>
      <Head>
        <title>News Portal</title>
        <meta name="description" content="A modern news portal with articles, videos, and live updates" />
      </Head>
      <LayoutDocument>
        <main className="max-w-6xl mx-auto py-12">
          <SearchBar />
          <CategoryFilter />
          <AuthorSelector />
          <ArticleCard article={/* dynamically selected */} />
          <div className="mt-8">
            <h2 className="text-3xl font-bold mb-4">Featured Stories</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <ArticleCard key={i} article={i === 1 ? await import('./app/article/1.tsx').default : i === 2 ? await import('./app/article/2.tsx').default : i === 3 ? await import('./app/article/3.tsx').default : null} />
              ))
            </div>
          </div>
        </main>
      </LayoutDocument>
    </>
  )
}