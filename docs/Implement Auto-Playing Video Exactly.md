# Auto-Playing Video Component

**Status: ✅ Implemented** — see `components/AutoPlayVideo.tsx`.

Create a reusable React component `<AutoPlayVideo />` that:

- [x] Uses IntersectionObserver with threshold 0.5
- [x] Plays muted when visible
- [x] Pauses when hidden
- [x] Supports HLS streams (.m3u8) with HLS.js fallback
- [x] Falls back to native video on Safari
- [x] Lazy loads source
- [x] Shows loading spinner
- [x] Exposes props: `src`, `poster`, `loop`, `muted`, `aspectRatio`
- [x] Works on mobile browsers
- [x] Cleans up observers on unmount
- [x] Tap/click to unmute, keyboard accessible
- [x] Picture-in-picture support

Additional notes:

- The component is a `'use client'` component (required by the App Router).
- `aspectRatio` is passed via the `className` (e.g. `aspect-[16/9]`); a
  sensible default is applied when omitted.
- Article pages render it whenever `Article.videoUrl` is set; the admin
  article editor accepts HLS or MP4 URLs.
