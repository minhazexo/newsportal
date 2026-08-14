import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { gridStories, demoLiveUpdates } from '../lib/demo'

const prisma = new PrismaClient()

async function main() {
  // ── Staff accounts ──────────────────────────────────────────
  await prisma.user.upsert({
    where: { email: 'author@example.com' },
    update: {},
    create: {
      email: 'author@example.com',
      name: 'Alex Morgan',
      avatarUrl: 'https://i.pravatar.cc/400?img=1',
      role: 'AUTHOR',
    },
  })

  await prisma.user.upsert({
    where: { email: 'editor@example.com' },
    update: { passwordHash: await bcrypt.hash('editor12345', 10) },
    create: {
      email: 'editor@example.com',
      name: 'Samira Chen',
      avatarUrl: 'https://i.pravatar.cc/400?img=2',
      role: 'EDITOR',
      passwordHash: await bcrypt.hash('editor12345', 10),
    },
  })

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { passwordHash: await bcrypt.hash('admin12345', 10) },
    create: {
      email: 'admin@example.com',
      name: 'System Admin',
      avatarUrl: 'https://i.pravatar.cc/400?img=3',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash('admin12345', 10),
    },
  })

  // Demo reader (login: reader@example.com / password123) — an active subscriber.
  const reader = await prisma.user.upsert({
    where: { email: 'reader@example.com' },
    update: {},
    create: {
      email: 'reader@example.com',
      name: 'Jane Reader',
      avatarUrl: 'https://i.pravatar.cc/400?img=5',
      role: 'SUBSCRIBER',
      passwordHash: await bcrypt.hash('password123', 10),
      emailPreferences: { breaking: true, dailyBriefing: true, weeklyDigest: false },
    },
  })

  await prisma.subscription.upsert({
    where: { userId: reader.id },
    update: {},
    create: {
      userId: reader.id,
      tier: 'DIGITAL',
      status: 'active',
    },
  })

  // ── Demo authors (match the bylines in the demo content) ────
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
  for (const author of demoAuthors) {
    await prisma.user.upsert({
      where: { email: author.email },
      update: {},
      create: {
        email: author.email,
        name: author.name,
        role: 'AUTHOR',
        avatarUrl: `https://i.pravatar.cc/400?u=${author.email}`,
      },
    })
  }

  // ── Categories ──────────────────────────────────────────────
  const categorySlugs = [
    'world',
    'politics',
    'business',
    'technology',
    'sports',
    'culture',
    'science',
  ]
  const categoryNames: Record<string, string> = {
    world: 'World',
    politics: 'Politics',
    business: 'Business',
    technology: 'Technology',
    sports: 'Sports',
    culture: 'Culture',
    science: 'Science',
  }
  for (const slug of categorySlugs) {
    await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: categoryNames[slug], slug },
    })
  }

  // ── Articles: the editorial demo content, with the old placeholder stories removed ──
  await prisma.article.deleteMany({
    where: { slug: { in: ['breaking-tech-summit', 'ai-news-future', 'climate-tech-innovations'] } },
  })

  for (const story of gridStories) {
    const author = demoAuthors.find((a) => a.name === story.author) ?? demoAuthors[0]
    const categorySlug =
      Object.entries(categoryNames).find(([, name]) => name === story.category)?.[0] ?? 'world'

    await prisma.article.upsert({
      where: { slug: story.slug },
      update: {
        title: story.title,
        excerpt: story.excerpt,
        content: story.content,
        featuredImage: story.image,
        ogImage: story.image,
        readTime: story.readTime,
        isSubscriberOnly: story.subscriberOnly ?? false,
        status: 'PUBLISHED',
      },
      create: {
        slug: story.slug,
        title: story.title,
        excerpt: story.excerpt,
        content: story.content,
        featuredImage: story.image,
        ogImage: story.image,
        readTime: story.readTime,
        publishedAt: new Date(story.date),
        isSubscriberOnly: story.subscriberOnly ?? false,
        status: 'PUBLISHED',
        author: { connect: { email: author.email } },
        category: { connect: { slug: categorySlug } },
        tags: {
          connectOrCreate: story.tags.map((tag) => {
            const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
            return { where: { slug }, create: { name: tag, slug } }
          }),
        },
      },
    })
  }

  // ── Live updates ────────────────────────────────────────────
  const liveCategorySlugs: Record<string, string> = {
    Business: 'business',
    Politics: 'politics',
    World: 'world',
    Science: 'science',
    Technology: 'technology',
    Sports: 'sports',
  }
  for (const update of demoLiveUpdates) {
    const author = demoAuthors.find((a) => a.name === update.author) ?? demoAuthors[0]
    const categorySlug = liveCategorySlugs[update.category] ?? 'world'
    const [hours, minutes] = update.time.replace(/\s?(AM|PM)/, '').split(':').map(Number)
    const hour24 =
      update.time.includes('PM') && hours < 12 ? hours + 12 : update.time.includes('AM') && hours === 12 ? 0 : hours
    const publishedAt = new Date(2026, 7, 13, hour24, minutes)

    await prisma.liveUpdate.upsert({
      where: { id: update.id },
      update: {},
      create: {
        id: update.id,
        content: update.content,
        publishedAt,
        author: { connect: { email: author.email } },
        category: { connect: { slug: categorySlug } },
      },
    })
  }

  // ── Comments (a few approved, one pending for the moderation queue) ──
  const firstStory = gridStories[0]
  const firstArticle = await prisma.article.findUnique({ where: { slug: firstStory.slug } })
  if (firstArticle) {
    const commentBodies = [
      {
        content: 'This is exactly the reporting I come here for. The detail on the cooling stations is fascinating.',
        status: 'APPROVED',
        email: 'reader@example.com',
      },
      {
        content: 'A welcome antidote to the usual doom. More of this, please.',
        status: 'APPROVED',
        email: 'a.reyes@example.com',
      },
      {
        content: 'I\u2019d love a follow-up on how smaller cities are funding these changes.',
        status: 'PENDING',
        email: 'elena.voss@example.com',
      },
    ]
    for (const comment of commentBodies) {
      await prisma.comment.create({
        data: {
          articleId: firstArticle.id,
          content: comment.content,
          status: comment.status as 'APPROVED' | 'PENDING',
          userId: (await prisma.user.findUnique({ where: { email: comment.email } }))!.id,
        },
      })
    }
  }

  // ── Newsletter subscribers ──────────────────────────────────
  for (const email of ['reader@example.com', 'newsletter.fan@example.com']) {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: {},
      create: { email },
    })
  }

  console.log('✅ Seed data created successfully!')
  console.log('   Admin:  admin@example.com / admin12345')
  console.log('   Editor: editor@example.com / editor12345')
  console.log('   Reader: reader@example.com / password123 (active subscriber)')
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
