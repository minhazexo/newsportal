import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, supabaseBucket } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/**
 * POST /api/upload
 * multipart/form-data with:
 *   - file:   the image/video to upload (required)
 *   - folder: optional subfolder, e.g. "articles" or "videos" (default "uploads")
 *
 * Returns { url, path } for the uploaded asset.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const folderValue = formData.get('folder')
    const folder =
      typeof folderValue === 'string' && folderValue.trim() ? folderValue.trim() : 'uploads'

    const admin = supabaseAdmin()

    // Make sure the bucket exists (idempotent).
    const { data: buckets } = await admin.storage.listBuckets()
    if (!buckets?.some((bucket) => bucket.name === supabaseBucket)) {
      const { error: createError } = await admin.storage.createBucket(supabaseBucket, {
        public: true,
      })
      if (createError && !createError.message.includes('already exists')) {
        throw createError
      }
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin'
    const safeFolder = folder.replace(/[^a-z0-9-_]/gi, '')
    const path = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`

    const { data, error } = await admin.storage.from(supabaseBucket).upload(path, file, {
      contentType: file.type || 'application/octet-stream',
      cacheControl: '3600',
    })

    if (error) {
      throw error
    }

    const { data: publicUrl } = admin.storage.from(supabaseBucket).getPublicUrl(data.path)

    return NextResponse.json({
      url: publicUrl.publicUrl,
      path: data.path,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Upload failed. Is Supabase configured?',
      },
      { status: 500 }
    )
  }
}
