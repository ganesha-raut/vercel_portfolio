import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function isCloudflareWorkerRuntime(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    ('Cloudflare' in globalThis ||
      (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'))
  )
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    // Fallback for build-time static analysis when DATABASE_URL is not set
    return new PrismaClient({
      log: ['error', 'warn'],
    })
  }

  const isLocal =
    connectionString.includes('localhost') ||
    connectionString.includes('127.0.0.1')

  const isWorker = isCloudflareWorkerRuntime()

  const pool = new Pool({
    connectionString,
    max: isWorker ? 1 : 5,
    idleTimeoutMillis: isWorker ? 1 : 10000,
    connectionTimeoutMillis: 5000,
    allowExitOnIdle: true,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  })

  const adapter = new PrismaPg(pool)

  return new PrismaClient({
    adapter,
    log: ['error', 'warn'],
  })
}

export const db: PrismaClient = isCloudflareWorkerRuntime()
  ? new Proxy({} as PrismaClient, {
      get(_target, prop, receiver) {
        const client = createPrismaClient()
        const value = Reflect.get(client, prop, receiver)
        return typeof value === 'function' ? value.bind(client) : value
      },
    })
  : (globalForPrisma.prisma ??= createPrismaClient())
