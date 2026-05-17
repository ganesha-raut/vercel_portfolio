import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

// NO CACHING - Always fresh data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const siteConfigs = await db.siteConfig.findMany();
    const configMap: Record<string, unknown> = {};
    
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }

    const response = NextResponse.json({
      personalInfo: configMap.personalInfo,
      typingTexts: configMap.typingTexts,
      stats: configMap.stats,
      profilePhoto: configMap.profile_photo,
      socialLinks: configMap.socialLinks || [],
    });

    // Prevent all caching
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;
  } catch (error) {
    console.error('Failed to fetch hero data:', error);
    return NextResponse.json({ error: 'Failed to fetch hero data' }, { status: 500 });
  }
}
