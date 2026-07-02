import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
const INDEXNOW_KEY = process.env.INDEXNOW_KEY || '';

// Complete list of all site URLs to submit
const ALL_SITE_URLS = [
  BASE_URL + '/',
  BASE_URL + '/about',
  BASE_URL + '/skills',
  BASE_URL + '/services',
  BASE_URL + '/projects',
  BASE_URL + '/blog',
  BASE_URL + '/certificates',
  BASE_URL + '/contact',
  BASE_URL + '/privacy',
  BASE_URL + '/terms',
];

/**
 * Step 1: Ping Google's sitemap endpoint
 * Google will re-crawl sitemap and discover all URLs
 */
async function pingGoogleSitemap() {
  try {
    const encoded = encodeURIComponent(`${BASE_URL}/sitemap.xml`);
    const res = await fetch(`https://www.google.com/ping?sitemap=${encoded}`);
    return { ok: res.ok, status: res.status, engine: 'Google' };
  } catch (e: any) {
    return { ok: false, error: e.message, engine: 'Google' };
  }
}

/**
 * Step 2: Submit all URLs to IndexNow
 * One call → Bing + Yandex + DuckDuckGo + Naver + Seznam all get notified
 */
async function pingIndexNow(urls: string[]) {
  if (!INDEXNOW_KEY) {
    return { ok: false, message: 'INDEXNOW_KEY not set in environment variables' };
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
    return {
      ok: res.ok || res.status === 202,
      status: res.status,
      urls_submitted: urls.length,
      engines: 'Bing, Yandex, DuckDuckGo, Naver, Seznam',
    };
  } catch (e: any) {
    return { ok: false, error: e.message };
  }
}

/**
 * Step 3: Fetch live sitemap and extract all dynamic URLs (blog posts, projects, etc.)
 * This ensures even newly published content gets submitted
 */
async function fetchSitemapUrls(): Promise<string[]> {
  try {
    const res = await fetch(`${BASE_URL}/sitemap.xml`, { cache: 'no-store' });
    if (!res.ok) return [];
    const xml = await res.text();
    const matches = xml.match(/<loc>(.*?)<\/loc>/g) || [];
    return matches.map((m) => m.replace(/<\/?loc>/g, '').trim());
  } catch {
    return [];
  }
}

/**
 * POST /api/seo/ping-all
 * - Reads sitemap.xml to get ALL URLs (static + dynamic blog posts, projects, services)
 * - Pings Google sitemap endpoint
 * - Submits ALL URLs to IndexNow (Bing/Yandex/DDG instant indexing)
 *
 * Auth: Bearer token (same admin JWT)
 */
export async function POST(request: NextRequest) {
  try {
    // Auth
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '');
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const startTime = Date.now();

    // Fetch all URLs from live sitemap (includes dynamic blog/project slugs)
    const sitemapUrls = await fetchSitemapUrls();
    const allUrls = sitemapUrls.length > 0 ? sitemapUrls : ALL_SITE_URLS;

    // Run Google ping + IndexNow in parallel
    const [googleResult, indexNowResult] = await Promise.all([
      pingGoogleSitemap(),
      pingIndexNow(allUrls),
    ]);

    const elapsed = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      elapsed_ms: elapsed,
      total_urls: allUrls.length,
      urls: allUrls,
      results: {
        google_sitemap_ping: {
          ...googleResult,
          note: 'Google will re-crawl sitemap within minutes to hours',
        },
        indexnow: {
          ...indexNowResult,
          note: 'Bing/Yandex/DuckDuckGo will index these URLs within minutes',
        },
      },
      google_search_console_links: allUrls.map((url) => ({
        url,
        inspect_link: `https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fganesharaut.in%2F&id=${encodeURIComponent(url)}`,
      })),
      note: {
        google_force_index:
          'Google does NOT provide a public API to force-index general web pages. ' +
          'Sitemap ping signals Google to crawl. For instant Google indexing, use ' +
          'GSC > URL Inspection > Request Indexing manually for key pages.',
        indexnow_google:
          'Google does participate in IndexNow indirectly via Bing partnerships. ' +
          'IndexNow submission often results in Google crawling within hours.',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Ping failed', details: error?.message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/seo/ping-all
 * Returns all URLs that will be submitted + GSC inspection links
 * No auth required (read-only info)
 */
export async function GET() {
  const sitemapUrls = await fetchSitemapUrls();
  const allUrls = sitemapUrls.length > 0 ? sitemapUrls : ALL_SITE_URLS;

  return NextResponse.json({
    total_urls: allUrls.length,
    urls: allUrls,
    sitemap: `${BASE_URL}/sitemap.xml`,
    indexnow_configured: !!INDEXNOW_KEY,
    // Ready-to-open GSC URL inspection links for each page
    gsc_inspection_links: allUrls.map((url) => ({
      url,
      gsc_link: `https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fganesharaut.in%2F&id=${encodeURIComponent(url)}`,
    })),
  });
}
