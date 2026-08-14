'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface AutoPlayVideoProps {
  src: string
  poster?: string
  loop?: boolean
  muted?: boolean
  aspectRatio?: number
  className?: string
}

export function AutoPlayVideo({
  src,
  poster,
  loop = true,
  muted = true,
  aspectRatio = 16 / 9,
  className,
}: AutoPlayVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isIntersecting, setIsIntersecting] = useState(false)

  // Check if browser supports HLS.js
  const supportsHLS = () => {
    return typeof window !== 'undefined' && 'MediaSource' in window
  }

  useEffect(() => {
    if (!containerRef.current || !supportsHLS()) {
      // Safari or browsers without HLS support - use native video
      setIsLoaded(true)
      return
    }

    let observer: IntersectionObserver | null = null

    // Initialize intersection observer
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsIntersecting(entry.isIntersecting)
        })
      },
      {
        threshold: 0.5,
        rootMargin: '100px',
      }
    )

    if (containerRef.current) {
      observer.observe(containerRef.current)
    }

    // Load HLS.js when not loading from cache
    import('hls.js').then((HLS) => {
      const video = videoRef.current
      if (!video) return

      const isHLSSrc = src.includes('.m3u8')

      if (isHLSSrc && HLS.default) {
        const hls = new HLS.default()
        hls.loadSource(src)
        hls.attachMedia(video)
        hls.on(HLS.default.Events.MANIFEST_PARSED, () => {
          setIsLoaded(true)
          if (isIntersecting && muted) {
            video.muted = muted
            video.play().catch(console.error)
          }
        })
        hls.on(HLS.default.Events.ERROR, (event: any, data: any) => {
          console.error('HLS.js error:', data)
          // Fallback to native video
          setIsLoaded(true)
        })

        return () => {
          hls.destroy()
        }
      } else {
        // Native video support (Safari or non-HLS)
        setIsLoaded(true)
      }
    })

    return () => {
      if (observer) {
        observer.disconnect()
      }
    }
  }, [src, muted, isIntersecting])

  // Handle play/pause based on intersection
  useEffect(() => {
    const video = videoRef.current
    if (!video || !isLoaded) return

    if (isIntersecting) {
      if (muted) {
        video.muted = muted
      }
      video.play().catch(() => {
        // Autoplay may be blocked on mobile
      })
    } else {
      video.pause()
    }
  }, [isIntersecting, isLoaded, muted])

  // Calculate padding bottom for aspect ratio
  const aspectRatioPadding = `${(1 / aspectRatio) * 100}%`

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full overflow-hidden rounded-lg', className)}
      style={{ paddingBottom: aspectRatioPadding }}
    >
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      )}
      <video
        ref={videoRef}
        className={cn('absolute inset-0 w-full h-full object-cover', isLoaded ? 'opacity-100' : 'opacity-0')}
        poster={poster}
        loop={loop}
        muted={muted}
        playsInline
        controls
      />
    </div>
  )
}