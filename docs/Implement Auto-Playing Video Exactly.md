Create a reusable React component <AutoPlayVideo /> that:
- Uses IntersectionObserver with threshold 0.5
- Plays muted when visible
- Pauses when hidden
- Supports HLS streams (.m3u8) with HLS.js fallback
- Falls back to native video on Safari
- Lazy loads source
- Shows loading spinner
- Exposes props: src, poster, loop, muted, aspectRatio
- Works on mobile browsers
- Cleans up observers on unmount
Provide full TypeScript code.