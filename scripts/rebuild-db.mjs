// Rebuilds the Supabase `public` schema to match prisma/schema.prisma and
// seeds it with the editorial demo content — all through the Management API
// query endpoint (no direct DB connection needed).
//
// Usage: node scripts/rebuild-db.mjs <access-token> <project-ref>
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import bcrypt from 'bcryptjs'

const [, , token, ref] = process.argv
if (!token || !ref) {
  console.error('usage: node scripts/rebuild-db.mjs <token> <ref>')
  process.exit(1)
}

const API = `https://api.supabase.com/v1/projects/${ref}/database/query`

async function runSql(sql) {
  const res = await fetch(API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: sql }),
  })
  const text = await res.text()
  if (!res.ok) {
    throw new Error(`SQL failed (${res.status}): ${text.slice(0, 500)}`)
  }
  return text
}

// 1) Generate DDL matching the current Prisma schema.
const ddl = execSync(
  'npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script',
  { encoding: 'utf8' }
)

// 2) Drop the outdated public tables/enums (demo data only — reseeded below).
const dropSql = `
DROP TABLE IF EXISTS "public"."_ArticleToTag" CASCADE;
DROP TABLE IF EXISTS "public"."Bookmark" CASCADE;
DROP TABLE IF EXISTS "public"."Reading" CASCADE;
DROP TABLE IF EXISTS "public"."Comment" CASCADE;
DROP TABLE IF EXISTS "public"."Subscription" CASCADE;
DROP TABLE IF EXISTS "public"."Notification" CASCADE;
DROP TABLE IF EXISTS "public"."PushSubscription" CASCADE;
DROP TABLE IF EXISTS "public"."NewsletterSubscriber" CASCADE;
DROP TABLE IF EXISTS "public"."MediaAsset" CASCADE;
DROP TABLE IF EXISTS "public"."LiveUpdate" CASCADE;
DROP TABLE IF EXISTS "public"."Tag" CASCADE;
DROP TABLE IF EXISTS "public"."Article" CASCADE;
DROP TABLE IF EXISTS "public"."Category" CASCADE;
DROP TABLE IF EXISTS "public"."User" CASCADE;
DROP TYPE IF EXISTS "public"."Role" CASCADE;
DROP TYPE IF EXISTS "public"."Tier" CASCADE;
DROP TYPE IF EXISTS "public"."ArticleStatus" CASCADE;
DROP TYPE IF EXISTS "public"."CommentStatus" CASCADE;
`

console.log('→ dropping outdated tables…')
await runSql(dropSql)

console.log('→ applying schema…')
await runSql(ddl)

console.log('→ seeding…')
await seed()

console.log('✅ Database rebuilt and seeded.')
console.log('   Admin:  admin@example.com / admin12345')
console.log('   Editor: editor@example.com / editor12345')
console.log('   Reader: reader@example.com / password123 (active subscriber)')

async function seed() {
  const esc = (s) => String(s).replace(/'/g, "''")
  const q = (s) => `'${esc(s)}'`

  // Load demo content (same data prisma/seed.ts uses).
  const { gridStories, demoLiveUpdates } = await import('../lib/demo.ts')

  const cuid = () => {
    const t = Date.now().toString(36)
    const r = Math.random().toString(36).slice(2, 10)
    return `c${t}${r}`
  }

  const pw = async (plain) => bcrypt.hash(plain, 10)
  const adminHash = await pw('admin12345')
  const editorHash = await pw('editor12345')
  const readerHash = await pw('password123')

  const staff = [
    { email: 'author@example.com', name: 'Alex Morgan', role: 'AUTHOR', hash: null, avatar: 'https://i.pravatar.cc/400?img=1' },
    { email: 'editor@example.com', name: 'Samira Chen', role: 'EDITOR', hash: editorHash, avatar: 'https://i.pravatar.cc/400?img=2' },
    { email: 'admin@example.com', name: 'System Admin', role: 'ADMIN', hash: adminHash, avatar: 'https://i.pravatar.cc/400?img=3' },
    { email: 'reader@example.com', name: 'Jane Reader', role: 'SUBSCRIBER', hash: readerHash, avatar: 'https://i.pravatar.cc/400?img=5' },
  ]
  const demoAuthors = [
    { name: 'Elena Voss', email: 'elena.voss@example.com' },
    { name: 'A. Reyes', email: 'a.reyes@example.com' },
    { name: 'M. Okonkwo', email: 'm.okonkwo@example.com' },
    { name: 'T. Lindqvist', email: 't.lindqvist@example.com' },
    { name: 'D. Alvarez', email: 'd.alvarez@example.com' },
    { name: 'N. Almeida', email: 'n.almeida@example.com' },
    { name: 'H. Okada', email: 'h.okada@example.com' },
    { name: 'C. Brooks', email: 'c.brooks@example.com' },
  ]

  const userIds = {}
  const insertUser = async (email, name, role, hash, avatar, prefs) => {
    const id = cuid()
    userIds[email] = id
    const prefsSql = prefs ? `'${esc(JSON.stringify(prefs))}'::jsonb` : 'NULL'
    await runSql(
      `INSERT INTO "User" (id, email, name, "passwordHash", "avatarUrl", role, "emailPreferences", "createdAt", "updatedAt") VALUES (${q(id)}, ${q(email)}, ${q(name)}, ${hash ? q(hash) : 'NULL'}, ${avatar ? q(avatar) : 'NULL'}, '${role}'::"Role", ${prefsSql}, NOW(), NOW())`
    )
  }

  for (const s of staff) {
    await insertUser(s.email, s.name, s.role, s.hash, s.avatar, s.email === 'reader@example.com' ? { breaking: true, dailyBriefing: true, weeklyDigest: false } : null)
  }
  for (const a of demoAuthors) {
    await insertUser(a.email, a.name, 'AUTHOR', null, `https://i.pravatar.cc/400?u=${a.email}`, null)
  }

  // Active subscription for the demo reader.
  await runSql(
    `INSERT INTO "Subscription" (id, "userId", tier, status, "createdAt", "updatedAt") VALUES (${q(cuid())}, ${q(userIds['reader@example.com'])}, 'DIGITAL'::"Tier", 'active', NOW(), NOW())`
  )

  // Categories.
  const catNames = {
    world: 'World', politics: 'Politics', business: 'Business', technology: 'Technology',
    sports: 'Sports', culture: 'Culture', science: 'Science',
  }
  const catIds = {}
  for (const [slug, name] of Object.entries(catNames)) {
    const id = cuid()
    catIds[slug] = id
    await runSql(`INSERT INTO "Category" (id, name, slug) VALUES (${q(id)}, ${q(name)}, ${q(slug)})`)
  }

  // Tags + articles.
  const tagIds = {}
  const getTagId = async (tag) => {
    const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    if (tagIds[slug]) return tagIds[slug]
    const id = cuid()
    tagIds[slug] = id
    await runSql(`INSERT INTO "Tag" (id, name, slug) VALUES (${q(id)}, ${q(tag)}, ${q(slug)})`)
    return id
  }

  const articleIds = {}
  for (const story of gridStories) {
    const author = demoAuthors.find((a) => a.name === story.author) ?? demoAuthors[0]
    const catSlug = Object.entries(catNames).find(([, n]) => n === story.category)?.[0] ?? 'world'
    const id = cuid()
    articleIds[story.slug] = id
    const publishedAt = new Date(story.date).toISOString()
    await runSql(
      `INSERT INTO "Article" (id, title, slug, excerpt, content, "featuredImage", "ogImage", status, "publishedAt", "readTime", "isSubscriberOnly", "createdAt", "updatedAt", "authorId", "categoryId") VALUES (${q(id)}, ${q(story.title)}, ${q(story.slug)}, ${q(story.excerpt)}, ${q(story.content)}, ${q(story.image)}, ${q(story.image)}, 'PUBLISHED'::"ArticleStatus", '${publishedAt}', ${story.readTime}, ${story.subscriberOnly ? 'true' : 'false'}, NOW(), NOW(), ${q(userIds[author.email])}, ${q(catIds[catSlug])})`
    )
    for (const tag of story.tags) {
      const tagId = await getTagId(tag)
      await runSql(`INSERT INTO "_ArticleToTag" ("A", "B") VALUES (${q(id)}, ${q(tagId)})`)
    }
  }

  // Live updates.
  const liveCat = {
    Business: 'business', Politics: 'politics', World: 'world', Science: 'science',
    Technology: 'technology', Sports: 'sports',
  }
  for (const u of demoLiveUpdates) {
    const author = demoAuthors.find((a) => a.name === u.author) ?? demoAuthors[0]
    const slug = liveCat[u.category] ?? 'world'
    const [hours, minutes] = u.time.replace(/\s?(AM|PM)/, '').split(':').map(Number)
    const hour24 = u.time.includes('PM') && hours < 12 ? hours + 12 : u.time.includes('AM') && hours === 12 ? 0 : hours
    const publishedAt = new Date(2026, 7, 13, hour24, minutes).toISOString()
    await runSql(
      `INSERT INTO "LiveUpdate" (id, content, "publishedAt", "authorId", "categoryId") VALUES (${q(u.id)}, ${q(u.content)}, '${publishedAt}', ${q(userIds[author.email])}, ${q(catIds[slug])})`
    )
  }

  // Comments (2 approved + 1 pending for the moderation queue).
  const firstArticleId = articleIds[gridStories[0].slug]
  const comments = [
    { content: 'This is exactly the reporting I come here for. The detail on the cooling stations is fascinating.', status: 'APPROVED', email: 'reader@example.com' },
    { content: 'A welcome antidote to the usual doom. More of this, please.', status: 'APPROVED', email: 'a.reyes@example.com' },
    { content: "I'd love a follow-up on how smaller cities are funding these changes.", status: 'PENDING', email: 'elena.voss@example.com' },
  ]
  for (const c of comments) {
    await runSql(
      `INSERT INTO "Comment" (id, "articleId", "userId", content, status, "createdAt") VALUES (${q(cuid())}, ${q(firstArticleId)}, ${q(userIds[c.email])}, ${q(c.content)}, '${c.status}'::"CommentStatus", NOW())`
    )
  }

  // Newsletter subscribers.
  for (const email of ['reader@example.com', 'newsletter.fan@example.com']) {
    await runSql(`INSERT INTO "NewsletterSubscriber" (id, email, "createdAt") VALUES (${q(cuid())}, ${q(email)}, NOW())`)
  }
}
