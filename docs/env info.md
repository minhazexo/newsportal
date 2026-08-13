# Environment Variables

This project uses environment variables for configuration. Below is a reference of all available variables and their purpose.

## Core Configuration

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Database connection string (Prisma) | `postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public` |
| `NEXT_PUBLIC_SITE_URL` | Base URL of the application | `https://www.mynewsportal.com` |
| `NEXTAUTH_SECRET` | Secret key for NextAuth | `super-secret-string` |
| `NEXTAUTH_URL` | Full URL to the application (used by NextAuth) | `https://www.mynewsportal.com` |
| `STRIPE_SECRET_KEY` | Stripe secret key for payments | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret for Stripe | `whsec_...` |
| `SUPABASE_URL` | Supabase project URL | `https://xyz.supabase.co` |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | `eyJhbGciOi...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | `Bearer eyJ...` |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint | `https://xxx.us.cache.amazonaws.elastaicache.com` |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis authentication token | `defaultkey` |
| `LLM_PROVIDER_API_KEY` | (Optional) API key for AI services | `sk_...` |
| `NODE_ENV` | Node environment (`development`, `production`, `test`) | `production` |

## Security Best Practices

1. **Never commit real secrets** – Use `.env.example` to document required variables.
2. **Prefix sensitive env vars** with `NEXT_PUBLIC_` only if they need to be exposed to the browser.
3. **Rotate secrets regularly** – Especially `NEXTAUTH_SECRET` and database credentials.
4. **Restrict database access** – Use network isolation or VPC peering for production databases.

## Example `.env` File

Create a `.env` file in the project root (this file should **NOT** be committed to version control):

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/mydb?schema=public"

# Application
NEXT_PUBLIC_SITE_URL="https://www.mynewsportal.com"
NODE_ENV="production"

# Authentication
NEXTAUTH_SECRET="a-very-long-random-secret-string"
NEXTAUTH_URL="${NEXT_PUBLIC_SITE_URL}"

# Payments
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Supabase
SUPABASE_URL="https://xyz.supabase.co"
SUPABASE_ANON_KEY="eyJhbGci..."
SUPABASE_SERVICE_ROLE_KEY="Bearer xxx"

# Redis (Caching)
UPSTASH_REDIS_REST_URL="https://xxx.redis.ест.aws.fastly.net"
UPSTASH_REDIS_REST_TOKEN="your-redis-token"

# File Storage
SUPABASE_STORAGE_BUCKET="my-news-media-bucket"

# Feature Flags
ENABLE_HLS_STREAMING="true"
ENABLE_WEB_PUSH="true"