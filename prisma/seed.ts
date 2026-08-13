import { PrismaClient } from '@prisma/client'
import { db } from './schema.sql'

async function seedData() {
  const prisma = new PrismaClient()

  try {
    // Clear existing data (optional - use with caution)
    // await prisma.$transaction([
    //   prisma.user.deleteMany(),
    //   prisma.article.deleteMany(),
    //   prisma.category.deleteMany(),
    //   prisma.tag.deleteMany(),
    //   prisma.comment.deleteMany(),
    //   prisma.subscription.deleteMany(),
    //   prisma.bookmark.deleteMany(),
    //   prisma.notification.deleteMany()
    // ])

    // Create authors
    const authors = [
      {
        id: 'author-1',
        email: 'author@example.com',
        name: 'Alex Morgan',
        avatarUrl: 'https://i.pravatar.cc/400?img=1',
        role: 'Author'
      },
      {
        id: 'author-2',
        email: 'editor@example.com',
        name: 'Samira Chen',
        avatarUrl: 'https://i.pravatar.cc/400?img=2',
        role: 'Editor'
      },
      {
        id: 'author-3',
        email: 'admin@example.com',
        name: 'System',
        avatarUrl: 'https://i.pravatar.cc/400?img=3',
        role: 'Admin'
      }
    ]
    .forEach(author => {
      await prisma.author.create({ data: author })
    })

    // Create categories
    const categories = [
      { id: 'cat-1', name: 'World', slug: 'world' },
      { id: 'cat-2', name: 'Technology', slug: 'technology' },
      { id: 'cat-3', name: 'Business', slug: 'business' },
      { id: 'cat-4', name: 'Science', slug: 'science' },
      { id: 'cat-5', name: 'Culture', slug: 'culture' }
    ]
    .forEach(category => {
      await prisma.category.create({ data: category })
    })

    // Create articles
    const articles = [
      {
        id: 'article-1',
        title: 'Breaking: Global Tech Summit 2026',
        slug: 'breaking-tech-summit',
        content: `The 2026 Global Tech Summit brought together leading engineers from around the world. Highlights included breakthroughs in quantum computing, sustainable hardware design, and AI ethics discussions.`,
        authorId: 'author-1',
        categoryId: 'cat-1',
        publishedAt: new Date('2026-08-10T10:00:00Z'),
        readTime: 320,
        featuredImage: 'https://picsum.photos/seed/article1/800/400.jpg'
      },
      {
        id: 'article-2',
        title: 'AI-Driven Journalism: The Future of News',
        slug: 'ai-news-future',
        content: `As artificial intelligence transforms content creation, news organizations face new challenges and opportunities. This article explores how AI is being used responsibly in journalism and what the future holds for the industry.`,
        authorId: 'author-2',
        categoryId: 'cat-2',
        publishedAt: new Date('2026-08-09T14:00:00Z'),
        readTime: 280,
        featuredImage: 'https://picsum.photos/seed/article2/800/400.jpg'
      },
      {
        id: 'article-3',
        title: 'Climate Tech Innovations',
        slug: 'climate-tech-innovations',
        content: `From carbon capture startups to renewable energy breakthroughs, the climate tech sector is experiencing rapid growth. This piece highlights emerging solutions addressing the climate crisis.`,
        authorId: 'author-1',
        categoryId: 'cat-3',
        publishedAt: new Date('2026-08-08T09:00:00Z'),
        readTime: 240,
        featuredImage: 'https://picsum.photos/seed/article3/800/400.jpg'
      }
    ]
    .forEach(article => {
      await prisma.article.create({ data: article })
    })

    // Create tags
    const tags = [
      { id: 'tag-1', name: 'technology', slug: 'technology' },
      { id: 'tag-2', name: 'artificial-intelligence', slug: 'artificial-intelligence' },
      { id: 'tag-3', name: 'global', slug: 'global' },
      { id: 'tag-4', name: 'sustainability', slug: 'sustainability' }
    ]
    .forEach(tag => {
      await prisma.tag.create({ data: tag })
    })

    console.log('✅ Seed data created successfully!')
  } catch (error) {
    console.error('❌ Seed failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

seedData()