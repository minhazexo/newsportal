import { createClient } from '@supabase/supabase-js'

// Accept both the Supabase-standard names and this project's existing
// convention from docs/env info.md.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || ''
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || ''
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export const isSupabaseConfigured = Boolean(url && anonKey)

/**
 * Browser-safe client using the anon key — safe to use in client components
 * for public reads (e.g. fetching public media URLs).
 */
export const supabase = isSupabaseConfigured ? createClient(url, anonKey) : null

/**
 * Server-only admin client using the service role key. Use this in API
 * routes / server components for uploads and storage management. Never
 * expose it to the browser.
 */
export function supabaseAdmin() {
  if (!url || !serviceRoleKey) {
    throw new Error(
      'Supabase is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to your environment.'
    )
  }
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Storage bucket used for media uploads. */
export const supabaseBucket = process.env.SUPABASE_STORAGE_BUCKET || 'news-media'
