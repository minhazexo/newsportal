/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Cap the build worker pool. Without this, Next sizes it from host
    // memory/cores and OOM-kills builds in memory-constrained environments.
    cpus: 2,
  },
}

module.exports = nextConfig
