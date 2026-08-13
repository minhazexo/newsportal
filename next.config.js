import { defineConfig } from 'next'
import prism from '@prisma/client'

export default defineConfig({
  reactStrictMode: true,
  experimental: {
    firestore: true,
  },
  modules: [
    {
      name: 'prisma',
      config: {
        schema: './prisma/schema.sql',
      },
    },
  ],
})