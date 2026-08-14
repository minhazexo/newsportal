import type { NextAuthOptions } from 'next-auth'
import { getServerSession } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import GitHubProvider from 'next-auth/providers/github'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      image?: string | null
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
  }
}

async function findOrCreateOAuthUser(profile: {
  email?: string | null
  name?: string | null
  image?: string | null
}) {
  if (!profile.email) return null
  const email = profile.email.toLowerCase()
  return prisma.user.upsert({
    where: { email },
    update: {
      name: profile.name ?? undefined,
      avatarUrl: profile.image ?? undefined,
      emailVerified: new Date(),
    },
    create: {
      email,
      name: profile.name || email.split('@')[0],
      avatarUrl: profile.image,
      emailVerified: new Date(),
    },
  })
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/auth/signin',
  },
  providers: [
    CredentialsProvider({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email.toLowerCase().trim() },
          })
          if (!user?.passwordHash) return null
          const valid = await bcrypt.compare(credentials.password, user.passwordHash)
          if (!valid) return null
          return { id: user.id, email: user.email, name: user.name, image: user.avatarUrl }
        } catch {
          return null
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
    ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
      ? [
          GitHubProvider({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        if (account?.provider && account.provider !== 'credentials') {
          // OAuth sign-in: resolve (or create) our database user so saved
          // articles / reading history work for social accounts too.
          try {
            const dbUser = await findOrCreateOAuthUser({
              email: user.email,
              name: user.name,
              image: user.image,
            })
            token.sub = dbUser?.id ?? user.id
          } catch {
            token.sub = user.id
          }
        } else {
          token.sub = user.id
        }
      }
      return token
    },
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub
      }
      return session
    },
  },
}

export function auth() {
  return getServerSession(authOptions)
}
