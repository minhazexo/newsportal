import { prisma } from '@/lib/prisma'
import { ArticleEditor } from '@/components/admin/ArticleEditor'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'New Article · News Portal Admin' }

export default async function NewArticlePage() {
  let categories: { id: string; name: string }[] = []
  try {
    categories = await prisma.category.findMany({ orderBy: { name: 'asc' } })
  } catch {
    categories = []
  }

  return (
    <div>
      <h2 className="border-b-2 border-rule-black pb-1 font-serif text-xl font-black text-ink">
        New article
      </h2>
      {categories.length === 0 && (
        <div className="mt-6 border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          No categories loaded yet — run <code className="font-bold">npm run seed</code> (or add
          categories first) so you can assign this article a section.
        </div>
      )}
      <div className="mt-6">
        <ArticleEditor categories={categories} />
      </div>
    </div>
  )
}
