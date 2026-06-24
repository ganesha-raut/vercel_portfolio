import Redis from 'ioredis';

let redis: Redis | null = null;

if (process.env.REDIS_URL) {
  try {
    redis = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
    });
    redis.on('error', (err) => {
      console.warn('Redis rate-limiter connection error, falling back to silent/in-memory mode:', err.message);
    });
  } catch (err) {
    console.warn('Failed to initialize Redis client, falling back to silent/in-memory mode:', err);
  }
}

// In-memory fallback if Redis is down/missing
const memoryDb = new Map<string, { count: number; expiresAt: number }>();

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = Math.floor(Date.now() / 1000);
  const reset = now + windowSeconds;

  if (redis) {
    try {
      const redisKey = `ratelimit:${key}`;
      const multi = redis.multi();
      multi.incr(redisKey);
      multi.ttl(redisKey);
      
      const results = await multi.exec();
      if (results && results.length >= 2) {
        const count = results[0][1] as number;
        const ttl = results[1][1] as number;

        // If it's a new key, set the expire time
        if (ttl === -1) {
          await redis.expire(redisKey, windowSeconds);
        }

        const remaining = Math.max(0, limit - count);
        return {
          success: count <= limit,
          limit,
          remaining,
          reset: ttl > 0 ? now + ttl : reset,
        };
      }
    } catch (err) {
      console.warn('Redis rateLimit call failed, falling back to in-memory:', err);
    }
  }

  // In-memory fallback logic
  const nowMs = Date.now();
  const entryKey = `${key}`;
  const entry = memoryDb.get(entryKey);

  // Clean up expired items periodically
  if (Math.random() < 0.05) {
    for (const [k, val] of memoryDb.entries()) {
      if (val.expiresAt < nowMs) {
        memoryDb.delete(k);
      }
    }
  }

  if (!entry || entry.expiresAt < nowMs) {
    const newEntry = {
      count: 1,
      expiresAt: nowMs + windowSeconds * 1000,
    };
    memoryDb.set(entryKey, newEntry);
    return {
      success: true,
      limit,
      remaining: limit - 1,
      reset: Math.floor(newEntry.expiresAt / 1000),
    };
  }

  entry.count += 1;
  const remaining = Math.max(0, limit - entry.count);
  return {
    success: entry.count <= limit,
    limit,
    remaining,
    reset: Math.floor(entry.expiresAt / 1000),
  };
}
