import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { verifyToken } from '@/lib/auth';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || '';

// All public URLs that should be pinged after content update
const ALL_SITE_URLS = [
  BASE_URL,
  `${BASE_URL}/about`,
  `${BASE_URL}/skills`,
  `${BASE_URL}/services`,
  `${BASE_URL}/projects`,
  `${BASE_URL}/blog`,
  `${BASE_URL}/certificates`,
  `${BASE_URL}/contact`,
  `${BASE_URL}/privacy`,
  `${BASE_URL}/terms`,
];

/**
 * Ping Google with sitemap URL (free, no API key needed)
 * This signals Google that sitemap has been updated
 */
async function pingGoogleSitemap(): Promise<{ ok: boolean; message: string }> {
  try {
    const sitemapUrl = encodeURIComponent(`${BASE_URL}/sitemap.xml`);
    const pingUrl = `https://www.google.com/ping?sitemap=${sitemapUrl}`;
    const res = await fetch(pingUrl, { method: 'GET' });
    return {
      ok: res.ok,
      message: res.ok ? 'Google sitemap pinged successfully' : `Google ping failed: ${res.status}`,
    };
  } catch (err: any) {
    return { ok: false, message: `Google ping error: ${err.message}` };
  }
}

/**
 * Ping Bing via IndexNow API
 * IndexNow also shares with: Yandex, DuckDuckGo, Seznam, Naver (all in one call!)
 * Requires: INDEXNOW_KEY env variable set
 */
async function pingIndexNow(urls: string[]): Promise<{ ok: boolean; message: string }> {
  if (!INDEXNOW_KEY) {
    return {
      ok: false,
      message: 'IndexNow skipped — INDEXNOW_KEY env variable not set. Add it to .env',
    };
  }

  try {
    const payload = {
      host: new URL(BASE_URL).hostname,
      key: INDEXNOW_KEY,
      keyLocation: `${BASE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: urls,
    };

    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });

    // IndexNow returns 200 (accepted), 202 (received), or 400/422/429 (errors)
    if (res.ok || res.status === 202) {
      return {
        ok: true,
        message: `IndexNow submitted ${urls.length} URLs to Bing/Yandex/DuckDuckGo (status: ${res.status})`,
      };
    }

    const body = await res.text().catch(() => '');
    return { ok: false, message: `IndexNow failed: ${res.status} — ${body}` };
  } catch (err: any) {
    return { ok: false, message: `IndexNow error: ${err.message}` };
  }
}

/**
 * POST /api/admin/revalidate
 *
 * Body (optional JSON):
 *   { "paths": ["/blog/my-post", "/project/my-project"] }  ← specific paths to revalidate
 *   {}  ← no body = revalidate everything
 *
 * What this does:
 *   1. Revalidates Next.js ISR cache for all pages (or specific paths)
 *   2. Pings Google's sitemap ping endpoint (free, signals sitemap update)
 *   3. Submits all/specific URLs to IndexNow (Bing/Yandex/DuckDuckGo instant indexing)
 */
export async function POST(request: NextRequest) {
  try {
    // Auth check
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '');
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse optional body for specific paths
    let specificPaths: string[] = [];
    try {
      const body = await request.json().catch(() => ({}));
      specificPaths = Array.isArray(body?.paths) ? body.paths : [];
    } catch {
      specificPaths = [];
    }

    // ── Step 1: Revalidate Next.js ISR cache ──────────────────────────
    revalidatePath('/api/portfolio-data');
    revalidatePath('/', 'layout');
    revalidatePath('/blog');
    revalidatePath('/projects');
    revalidatePath('/services');
    revalidatePath('/about');
    revalidatePath('/skills');
    revalidatePath('/contact');
    revalidatePath('/certificates');
    revalidatePath('/privacy');
    revalidatePath('/terms');

    // Revalidate specific dynamic paths if provided (e.g. /blog/my-slug)
    if (specificPaths.length > 0) {
      specificPaths.forEach((p) => revalidatePath(p));
    }

    // ── Step 2: Build URL list for indexing ──────────────────────────
    const urlsToSubmit =
      specificPaths.length > 0
        ? specificPaths.map((p) => `${BASE_URL}${p.startsWith('/') ? p : '/' + p}`)
        : ALL_SITE_URLS;

    // ── Step 3: Ping Google sitemap (always, free) ────────────────────
    const googleResult = await pingGoogleSitemap();

    // ── Step 4: Submit to IndexNow (Bing/Yandex/DDG) ─────────────────
    const indexNowResult = await pingIndexNow(urlsToSubmit);

    return NextResponse.json({
      success: true,
      cache: 'revalidated',
      paths_revalidated: specificPaths.length > 0 ? specificPaths : 'all',
      google_sitemap_ping: googleResult,
      indexnow: indexNowResult,
      urls_submitted: urlsToSubmit,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Revalidation error:', error);
    return NextResponse.json(
      { error: 'Failed to revalidate cache', details: error?.message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/admin/revalidate?secret=YOUR_SECRET
 *
 * Quick URL Inspection check — tells you which pages are in ISR cache.
 * NOTE: Google Search Console API is read-only, cannot force-index via API.
 *       Only IndexNow (above) + manual GSC UI can trigger indexing.
 */
export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret');
  if (secret !== process.env.ADMIN_SECRET && secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    status: 'ok',
    base_url: BASE_URL,
    sitemap_url: `${BASE_URL}/sitemap.xml`,
    indexnow_configured: !!INDEXNOW_KEY,
    indexnow_key_file: INDEXNOW_KEY ? `${BASE_URL}/${INDEXNOW_KEY}.txt` : null,
    all_pages: ALL_SITE_URLS,
    note: {
      google_indexing_api: 'NOT available for general web pages. Only JobPosting/BroadcastEvent schemas.',
      google_sitemap_ping: 'Available — free, no API key. Signals Google about sitemap update.',
      indexnow: 'Available — submits to Bing, Yandex, DuckDuckGo, Naver all at once.',
      google_force_index: 'Only possible via Google Search Console UI > URL Inspection > Request Indexing.',
    },
  });
}
