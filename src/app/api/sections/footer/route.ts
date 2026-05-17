import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

// NO CACHING - Always fresh data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [socialLinks, siteConfigs] = await Promise.all([
      db.socialLink.findMany({
        where: { visible: true },
        orderBy: { order: 'asc' },
      }),
      db.siteConfig.findMany(),
    ]);

    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }

    const response = NextResponse.json({
      personalInfo: configMap.personalInfo,
      socialLinks,
      contactInfo: {
        email: (configMap.personalInfo as any)?.email,
        phone: (configMap.personalInfo as any)?.phone,
        location: (configMap.personalInfo as any)?.location,
      },
    });

    // Prevent all caching
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;
  } catch (error) {
    console.error('Failed to fetch footer data:', error);
    return NextResponse.json({ error: 'Failed to fetch footer data' }, { status: 500 });
  }
}
