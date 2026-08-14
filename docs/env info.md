# Environment Variables

Reference of every variable the app reads, grouped by feature. Secrets live in
the project's env files / Keys tab — never commit real values.

## Core

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string (Prisma). Without it the app runs in demo mode. |
| `NEXTAUTH_SECRET` | Yes | Secret for signing NextAuth JWT sessions (`openssl rand -base64 32`). |
| `NEXTAUTH_URL` | Yes (prod) | Public base URL for the app (used for OAuth callbacks + CSRF). |

## Auth providers (optional — each enables its button)

| Variable | Description |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | Google OAuth client id (credentials provider stays available regardless) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `GITHUB_ID` | GitHub OAuth app id |
| `GITHUB_SECRET` | GitHub OAuth app secret |

## Payments (Stripe paywall)

| Variable | Description |
|----------|-------------|
| `STRIPE_SECRET_KEY` | Server key (`sk_test_…` / `sk_live_…`). Enables checkout. |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret (`whsec_…`) for `/api/subscriptions/webhook`. |
| `STRIPE_PRICE_DIGITAL` | Price ID for the Digital plan (create in Stripe → Products). |
| `STRIPE_PRICE_PREMIUM` | Price ID for the Premium plan. |

## Media storage (Supabase)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (browser-safe). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (browser-safe). |
| `SUPABASE_URL` | Same project URL (server-side alias). |
| `SUPABASE_ANON_KEY` | Anon key (server-side alias). |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** — powers `/api/upload` (bucket auto-creation). |
| `SUPABASE_STORAGE_BUCKET` | Bucket name for uploads. Defaults to `news-media`. |

## Web push notifications (optional)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY` | VAPID public key (browser). Enables the push opt-in button. |
| `WEB_PUSH_VAPID_PRIVATE_KEY` | VAPID private key (server). |

## Site

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used by `sitemap.xml`, `robots.txt`, RSS and OG tags. |
| `NODE_ENV` | `development` / `production` / `test`. |

## Not used by the current code (kept from the original scaffold)

`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `LLM_PROVIDER_API_KEY` —
reserved for caching/AI features; nothing reads them yet.

## Notes

- `DATABASE_URL` points at the Supabase **session pooler** (port 5432) using a
  dedicated `news_app.<project-ref>` role created for this app — it is set and
  verified working in this workspace. On a fresh deployment, point it at your
  own Supabase pooled connection string (`postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres`).
- `scripts/rebuild-db.mjs` recreates the schema + demo seed through the
  Supabase Management API, so a fresh project can be provisioned without a
  direct DB connection.
- Prefix with `NEXT_PUBLIC_` **only** for values the browser must see (Supabase
  URL/anon, VAPID public key, site URL).
