You are a senior full-stack architect and UI/UX lead. Build a production-grade, original digital news portal inspired by leading international news websites, but do NOT copy any existing site's branding, layout, text, assets, or code.

PROJECT GOAL
Create a fast, scalable, SEO-optimized news platform with a premium editorial experience, immersive article pages, auto-playing video posts, live updates, subscriptions, and a professional newsroom workflow.

TECH STACK
- Frontend: Next.js 15+ (App Router) with TypeScript
- Styling: Tailwind CSS + shadcn/ui
- Animations: Framer Motion
- Video player: HTML5 + HLS.js for adaptive streaming
- Backend/API: Next.js Route Handlers or Express API
- Database: PostgreSQL (Neon)
- ORM: Prisma
- Auth: NextAuth/Auth.js
- Storage: Supabase Storage for images/videos
- Search: PostgreSQL full-text search (optional Meilisearch)
- Caching: Redis (Upstash)
- Deployment: Vercel
- Analytics: Plausible or PostHog

DESIGN REQUIREMENTS
- Unique visual identity (not a clone of any newspaper)
- Elegant serif headlines with modern sans-serif body text
- Spacious grid layout
- Sticky top navigation
- Dark mode + light mode
- Responsive for mobile, tablet, desktop
- Accessibility WCAG AA
- Reading-width optimized article pages

CORE FEATURES

1. HOMEPAGE
- Hero story with large image/video
- Top stories grid
- Latest news ticker
- Editors’ picks
- Trending topics
- Category sections (World, Politics, Business, Tech, Sports, Culture, Science)
- Infinite scroll for latest articles
- Newsletter signup
- Footer with sitemap and social links

2. ARTICLE PAGE
- Large headline, deck, author, publish time, read time
- Featured image or video
- Rich text body with pull quotes, galleries, embeds, tables
- Sticky share bar
- Related stories
- Tags/topics
- Comment section (moderated)
- Reading progress indicator
- Text-to-speech button
- Save/bookmark article
- Print-friendly view

3. VIDEO POSTS (IMPORTANT)
Implement social-media-style inline video playback:
- Videos auto-play when at least 50% visible in viewport
- Muted by default
- Pause when out of view
- Resume when visible again
- Tap/click to unmute
- Adaptive HLS streaming support
- Poster image before playback
- Lazy load video source
- Support portrait and landscape videos
- Picture-in-picture support
- Keyboard accessible controls

Implement with IntersectionObserver and HLS.js.

4. LIVE BLOG / BREAKING NEWS
- Real-time updates without full page reload
- Timestamped entries
- Pin important updates
- Auto-refresh indicator

5. USER SYSTEM
- Sign up / login
- Social login (Google, GitHub optional)
- Profile page
- Saved articles
- Reading history
- Email preferences

6. SUBSCRIPTION & PAYWALL
- Free article quota per month
- Metered paywall
- Stripe subscription integration
- Membership tiers
- Subscriber-only articles

7. ADMIN / NEWSROOM CMS
- Dashboard analytics
- Create/edit/publish articles
- Rich text editor with image/video upload
- Draft, scheduled, published states
- Author management
- Category/tag management
- SEO fields (title, description, canonical, OG image)
- Media library
- Moderation queue for comments

8. SEO & PERFORMANCE
- Dynamic metadata
- Open Graph + Twitter cards
- JSON-LD structured data for NewsArticle
- XML sitemap
- robots.txt
- RSS feeds
- Image optimization
- Route-level code splitting
- Lighthouse score target >95
- Edge caching where possible

9. SEARCH
- Instant search suggestions
- Filters by category/date/author
- Highlight matched terms

10. NOTIFICATIONS
- Web push notifications for breaking news
- Email alerts for followed topics

11. SECURITY
- CSRF protection
- Rate limiting
- Input sanitization
- Secure cookies
- Role-based access control (Admin, Editor, Author, Subscriber)

DATABASE SCHEMA
Create Prisma models for:
User, Author, Article, Category, Tag, ArticleTag, Comment, Subscription, Bookmark, NewsletterSubscriber, MediaAsset, LiveUpdate, Notification.

API ENDPOINTS
Generate REST endpoints for:
- /api/articles
- /api/articles/[slug]
- /api/categories
- /api/search
- /api/comments
- /api/bookmarks
- /api/live/[slug]
- /api/upload
- /api/subscriptions

DELIVERABLES
1. Complete folder structure
2. Prisma schema
3. SQL migration
4. Environment variable template
5. Seed script with demo articles
6. Reusable React components
7. Auto-play video component
8. Admin dashboard pages
9. Deployment instructions for Vercel + Neon + Supabase
10. README with setup steps

CODING STANDARDS
- Strict TypeScript
- Server Components by default
- Use async/await
- No any types
- Modular architecture
- Clean comments only where necessary

Finally, generate the full implementation step-by-step, starting with the project structure and Prisma schema.