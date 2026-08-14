import { PrismaClient } from '@prisma/client'

declare global {
  var prisma: PrismaClient | undefined
}

export const prisma = global.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') global.prisma = prisma

/**
 * True when Prisma failed because DATABASE_URL is missing, unreachable, or
 * rejecting connections (wrong credentials, auth circuit-breaker, host down).
 */
export function isDatabaseUnavailable(error: unknown) {
  const message = error instanceof Error ? error.message : ''
  const markers = [
    'Environment variable not found',
    'reach database',
    'Can\u2019t reach database',
    'Error querying the database',
    'Connection refused',
    'ECONNREFUSED',
    'getaddrinfo ENOTFOUND',
    'too many authentication failures',
    'P1000',
    'P1001',
    'P1002',
    'P1003',
  ]
  return markers.some((marker) => message.includes(marker))
}