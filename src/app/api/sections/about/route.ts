import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

// NO CACHING - Always fresh data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [siteConfigs, timeline, skills] = await Promise.all([
      db.siteConfig.findMany(),
      db.timeline.findMany({ orderBy: { order: 'asc' } }),
      db.skill.findMany(),
    ]);

    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }

    const response = NextResponse.json({
      personalInfo: configMap.personalInfo,
      timeline,
      aboutFunFacts: configMap.about_fun_facts,
      resumeUrl: configMap.resume_url,
      skills,
    });

    // Prevent all caching
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;
  } catch (error) {
    console.error('Failed to fetch about data:', error);
    return NextResponse.json({ error: 'Failed to fetch about data' }, { status: 500 });
  }
}
