# News Portal

A production-grade digital news platform built with **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma/PostgreSQL**, following the master spec in [`Project to create.md`](Project%20to%20create.md).

## What's built

- **Editorial homepage** — newspaper-style masthead, sticky utility bar, section nav, breaking banner, top-stories grid, opinion, arts/science/world sections, sidebar (Most Popular, Editors' Picks), newsletter, mega-footer, dark mode, search overlay
- **Article pages** — SEO metadata + JSON-LD, auto-playing HLS video, reading-progress bar, text-to-speech, save/bookmark, share bar, related stories, moderated comments
- **Metered paywall + subscriptions** — 5 free articles/month (cookie-metered), subscriber-only stories, Stripe Checkout (Digital $9 / Premium $15), webhook sync, cancel at period end
- **User system** — credentials + optional Google/GitHub sign-in, profile with saved articles, reading history, email preferences, notifications feed, web-push opt-in
- **Live blog** — auto-refreshing live updates page + API
- **Newsroom CMS** — `/admin` dashboard with analytics, article editor (draft/published/scheduled, media upload to Supabase Storage, SEO fields), category management, comment moderation
- **SEO & performance** — dynamic metadata, Open Graph/Twitter cards, JSON-LD `NewsArticle`, `sitemap.xml`, `robots.txt`, RSS feed (`/feed.xml`), server components by default
- **Search** — `/api/search` with instant suggestions (demo fallback included)
- **Media** — `/api/upload` stores images/videos in Supabase Storage

The database is a **Supabase Postgres** instance (wired via `DATABASE_URL`, schema migrated + demo content seeded). If the database is ever unreachable, every page and API degrades gracefully to curated demo content.

## Run it

```bash
npm install
npm run dev              # http://localhost:3000
npm run build            # production build
```

The Supabase database is already migrated and seeded in this workspace. For a fresh
deployment, point `DATABASE_URL` at a Postgres (e.g. your Supabase pooled
connection), then:

```bash
npx prisma migrate dev   # create the schema
npm run seed             # demo authors, stories, live updates, comments + accounts
```

`scripts/rebuild-db.mjs` is an alternative that rebuilds and seeds the schema
through the Supabase Management API (no direct DB connection needed):
`node scripts/rebuild-db.mjs <access-token> <project-ref>`.

### Demo accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@example.com` | `admin12345` |
| Editor | `editor@example.com` | `editor12345` |
| Reader (subscriber) | `reader@example.com` | `password123` |

## Documentation

1. [`Project to create.md`](Project%20to%20create.md) — master specification + build status
2. [`env info.md`](env%20info.md) — environment variables reference
3. [`for premium feel.md`](for%20premium%20feel.md) — premium feature backlog
4. [`Implement Auto-Playing Video Exactly.md`](Implement%20Auto-Playing%20Video%20Exactly.md) — video component spec (implemented)
