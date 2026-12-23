import Redis from 'ioredis';
import { isIP } from 'node:net';

const GLOBAL_LIMIT = 120;
const ABUSE_LIMIT = 10;
const ABUSE_WINDOW = 600;
const BLOCK_SECONDS = 900;
const MAX_MEMORY_KEYS = 10000;

const redis = process.env.REDIS_URL ? new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 1, connectTimeout: 1500, commandTimeout: 1500,
  enableOfflineQueue: false,
}) : null;
redis?.on('error', () => console.warn('[rate-limit] Redis unavailable; using per-instance fallback'));

// Atomic, shared counters and cooldown for each IP, across server instances.
const CHECK_SCRIPT = `
local function inc(key, seconds)
  local count = redis.call('INCR', key)
  if redis.call('TTL', key) < 0 then redis.call('EXPIRE', key, seconds) end
  return count, redis.call('TTL', key)
end
local block = redis.call('TTL', KEYS[1])
if block > 0 then return {0, block, 1} end
local total, totalTTL = inc(KEYS[2], 60)
local count, ttl = inc(KEYS[3], 60)
if total <= tonumber(ARGV[1]) and count <= tonumber(ARGV[2]) then return {1, ttl, 0} end
local abuse = inc(KEYS[4], tonumber(ARGV[4]))
if abuse >= tonumber(ARGV[3]) then
  redis.call('SET', KEYS[1], '1', 'EX', ARGV[5])
  redis.call('DEL', KEYS[4])
  return {0, tonumber(ARGV[5]), 1}
end
if total > tonumber(ARGV[1]) then ttl = math.max(ttl, totalTTL) end
return {0, ttl, 0}
`;

type Counter = { count: number; expiresAt: number };
const memory = new Map<string, Counter>();

function increment(key: string, seconds: number, now: number) {
  let entry = memory.get(key);
  if (!entry || entry.expiresAt <= now) {
    if (memory.size >= MAX_MEMORY_KEYS) {
      for (const [k, value] of memory) if (value.expiresAt <= now) memory.delete(k);
      if (memory.size >= MAX_MEMORY_KEYS) memory.delete(memory.keys().next().value!);
    }
    entry = { count: 0, expiresAt: now + seconds * 1000 };
    memory.set(key, entry);
  }
  entry.count++;
  return entry;
}

export function getClientIp(request: Request): string {
  // Only Vercel-managed headers on Vercel. Do not trust CF-Connecting-IP
  // on a directly accessible origin.
  const raw = (process.env.VERCEL === '1'
    ? request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for')
    : request.headers.get('x-forwarded-for'))?.split(',')[0].trim() || '';
  if (!isIP(raw)) return 'unknown';
  return isIP(raw) === 6 ? new URL(`http://[${raw}]/`).hostname.slice(1, -1) : raw;
}

export interface RateLimitResult {
  success: boolean;
  retryAfter: number;
  blocked: boolean;
}

export async function rateLimit(ip: string, bucket: string, limit: number): Promise<RateLimitResult> {
  const prefix = `ratelimit:{${ip}}`;
  const keys = [`${prefix}:block`, `${prefix}:global`, `${prefix}:route:${bucket}`, `${prefix}:abuse`];
  if (redis) {
    try {
      const [success, retryAfter, blocked] = await redis.eval(CHECK_SCRIPT, keys.length, ...keys,
        GLOBAL_LIMIT, limit, ABUSE_LIMIT, ABUSE_WINDOW, BLOCK_SECONDS) as number[];
      return { success: success === 1, retryAfter: Math.max(1, retryAfter), blocked: blocked === 1 };
    } catch {
      // Degrade to a bounded, per-instance limiter during Redis outages.
    }
  }

  const now = Date.now();
  const block = memory.get(keys[0]);
  if (block && block.expiresAt > now) {
    return { success: false, retryAfter: Math.ceil((block.expiresAt - now) / 1000), blocked: true };
  }
  const total = increment(keys[1], 60, now);
  const route = increment(keys[2], 60, now);
  const retryAfter = Math.max(1, Math.ceil((Math.max(route.expiresAt, total.expiresAt) - now) / 1000));
  if (total.count <= GLOBAL_LIMIT && route.count <= limit) {
    return { success: true, retryAfter, blocked: false };
  }
  const abuse = increment(keys[3], ABUSE_WINDOW, now);
  if (abuse.count >= ABUSE_LIMIT) {
    increment(keys[0], BLOCK_SECONDS, now);
    memory.delete(keys[3]);
    console.warn('[rate-limit] Temporary IP cooldown activated');
    return { success: false, retryAfter: BLOCK_SECONDS, blocked: true };
  }
  return { success: false, retryAfter, blocked: false };
}
