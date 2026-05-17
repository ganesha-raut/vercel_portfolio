import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

// NO CACHING - Always fresh data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [skills, siteConfigs] = await Promise.all([
      db.skill.findMany({
        orderBy: [{ category: 'asc' }, { order: 'asc' }],
      }),
      db.siteConfig.findMany(),
    ]);

    // Group skills by category
    const skillCategories = (skills as any[]).reduce((acc: Record<string, any[]>, skill: any) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    }, {});

    // Get category icons from config
    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }

    const response = NextResponse.json({
      skills,
      skillCategories,
      categoryIcons: configMap.categoryIcons,
    });

    // Prevent all caching
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;
  } catch (error) {
    console.error('Failed to fetch skills:', error);
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 });
  }
}
