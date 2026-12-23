import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

const privateHeaders = { 'Cache-Control': 'private, no-store' };
const defaultProject = 'prj_zCkrXBTpKgWUU3FlR9UpuLuWBkDL';
const defaultTeam = 'team_V3uuDzQ2LGonXHZH3WJZWiax';

type AnalyticsRow = {
  timestamp?: string;
  requestPath?: string;
  referrerHostname?: string;
  pageviews: number;
  visitors: number;
};

function isRow(value: unknown): value is AnalyticsRow {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return Number.isFinite(row.pageviews) && Number.isFinite(row.visitors);
}

async function aggregate(token: string, by: string, since: string, until: string): Promise<AnalyticsRow[]> {
  const url = new URL('https://api.vercel.com/v1/query/web-analytics/visits/aggregate');
  url.search = new URLSearchParams({
    projectId: process.env.VERCEL_ANALYTICS_PROJECT_ID || defaultProject,
    teamId: process.env.VERCEL_ANALYTICS_TEAM_ID || defaultTeam,
    since, until, by, limit: '10',
  }).toString();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Analytics API returned ${response.status}`);
  const result = await response.json();
  if (!Array.isArray(result.data) || !result.data.every(isRow)) throw new Error('Invalid analytics response');
  return result.data;
}

async function loadAnalytics(token: string) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const start = new Date(`${today}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() - 6);
  const since = start.toISOString();
  const until = now.toISOString();
  const [daily, pages, sources] = await Promise.all([
    aggregate(token, 'day', since, until),
    aggregate(token, 'requestPath', since, until),
    aggregate(token, 'referrerHostname', since, until),
  ]);
  const todayRow = daily.find(row => row.timestamp?.slice(0, 10) === today);
  return {
    configured: true as const,
    updatedAt: now.toISOString(),
    todayVisitors: todayRow?.visitors ?? 0,
    todayPageviews: todayRow?.pageviews ?? 0,
    weekPageviews: daily.reduce((sum, row) => sum + row.pageviews, 0),
    pages: pages.map(row => ({ label: row.requestPath || 'Unknown', pageviews: row.pageviews })),
    sources: sources.map(row => ({ label: row.referrerHostname || 'Direct / unknown', pageviews: row.pageviews })),
  };
}

type Report = Awaited<ReturnType<typeof loadAnalytics>>;
let cached: { until: number; report: Report } | undefined;
let pending: Promise<Report> | undefined;

export async function GET(request: Request) {
  if (!await getAuthenticatedAdmin(request)) return unauthorizedResponse();
  const token = process.env.VERCEL_ANALYTICS_TOKEN;
  if (!token) return NextResponse.json({ configured: false }, { headers: privateHeaders });

  try {
    if (!cached || cached.until <= Date.now()) {
      pending ??= loadAnalytics(token).then(report => {
        cached = { until: Date.now() + 60_000, report };
        return report;
      }).finally(() => { pending = undefined; });
      return NextResponse.json(await pending, { headers: privateHeaders });
    }
    return NextResponse.json(cached.report, { headers: privateHeaders });
  } catch {
    return NextResponse.json({ error: 'Vercel Analytics unavailable. Check tracking, token and project access.' }, { status: 502, headers: privateHeaders });
  }
}
