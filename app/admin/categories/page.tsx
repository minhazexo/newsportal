import { prisma } from '@/lib/prisma'
import { NewCategoryForm } from '@/components/admin/NewCategoryForm'
import { AdminActionButton } from '@/components/admin/AdminActionButton'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Categories · News Portal Admin' }

export default async function AdminCategoriesPage() {
  let categories: { id: string; name: string; slug: string; _count: { articles: number } }[] = []
  let dbError = ''

  try {
    categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { articles: true } } },
    })
  } catch {
    dbError = 'The database is not connected.'
  }

  return (
    <div>
      <h2 className="border-b-2 border-rule-black pb-1 font-serif text-xl font-black text-ink">
        Categories
      </h2>

      {dbError && (
        <div className="mt-6 border border-accent/40 bg-accent/5 px-4 py-3 text-[13px] text-accent">
          {dbError}
        </div>
      )}

      <div className="mt-6">
        <NewCategoryForm />
      </div>

      {categories.length > 0 && (
        <ul className="mt-8 divide-y divide-rule">
          {categories.map((category) => (
            <li key={category.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-serif text-[16px] font-bold text-ink">{category.name}</p>
                <p className="text-[12px] text-ink-muted">
                  /{category.slug} · {category._count.articles} article
                  {category._count.articles === 1 ? '' : 's'}
                </p>
              </div>
              <AdminActionButton
                variant="danger"
                label="Delete"
                method="DELETE"
                url={`/api/admin/categories/${category.id}`}
                confirm={`Delete the "${category.name}" section?`}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
