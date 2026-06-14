import Redis from 'ioredis';

const globalForRedis = global as unknown as { redis: Redis };

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis =
  globalForRedis.redis ||
  new Redis(redisUrl, {
    enableOfflineQueue: false,
    connectTimeout: 2000,
    // Fail fast if Redis is not available locally so the app doesn't hang
    retryStrategy(times) {
      if (times > 2) {
        console.warn('Redis connection failed. Falling back to no-cache.');
        return null; // Stop retrying
      }
      return 500;
    },
    maxRetriesPerRequest: 1,
  });

// Handle connection errors gracefully without crashing
redis.on('error', (err) => {
  console.warn('Redis connection error:', err.message);
});

if (process.env.NODE_ENV !== 'production') globalForRedis.redis = redis;

export default redis;
