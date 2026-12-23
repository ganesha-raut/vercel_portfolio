import { NextRequest, NextResponse } from 'next/server';
import { getClientIp, rateLimit } from '@/lib/rate-limiter';

// Fixed buckets prevent arbitrary URLs and query strings creating new counters.
function policy(path: string, method: string): [string, number] {
  if (method === 'POST') {
    if (path === '/api/admin/login') return ['login', 5];
    if (path === '/api/admin/2fa/verify' || path === '/api/admin/2fa/gate-verify') return ['2fa', 5];
    if (path === '/api/chat') return ['chat', 15];
    if (path === '/api/contact') return ['contact', 3];
    if (path === '/api/subscribe') return ['subscribe', 5];
    if (path === '/api/appointments') return ['appointment', 3];
    if (/^\/api\/projects\/[^/]+\/(like|view)$/.test(path)) return ['engagement', 30];
    if (path === '/api/admin/revalidate') return ['revalidate', 10];
  }
  if (path === '/api/image-proxy') return ['image-proxy', 30];
  if (path === '/api/chat') return ['chat-status', 15];
  return ['other-api', 120];
}

export async function proxy(request: NextRequest) {
  const [bucket, limit] = policy(request.nextUrl.pathname.replace(/\/$/, ''), request.method);
  const result = await rateLimit(getClientIp(request), bucket, limit);
  if (!result.success) {
    return NextResponse.json({
      error: result.blocked ? 'Temporarily blocked due to excessive requests.' : 'Too many requests. Try again later.',
    }, { status: 429, headers: {
      'Retry-After': String(result.retryAfter),
      'X-RateLimit-Remaining': '0',
      'Cache-Control': 'private, no-store',
    } });
  }
  return NextResponse.next();
}

// Leave static pages and the cached portfolio API to CDN/WAF protection,
// avoiding a server invocation for every cached page view.
export const config = { matcher: ['/api/((?!portfolio-data(?:/|$)).*)'] };
