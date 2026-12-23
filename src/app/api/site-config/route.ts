import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET(request: Request) {
  try {
    if (!await getAuthenticatedAdmin(request)) return unauthorizedResponse();
    const configs = await db.siteConfig.findMany();

    const configMap: Record<string, unknown> = {};
    for (const config of configs) {
      // Try to parse JSON values, otherwise return as string
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }

    return NextResponse.json(configMap, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Failed to fetch site config:', error);
    return NextResponse.json({ error: 'Failed to fetch site config' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();

    if (typeof body !== 'object' || body === null) {
      return NextResponse.json({ error: 'Request body must be a key-value object' }, { status: 400 });
    }

    const results: any[] = [];

    for (const [key, value] of Object.entries(body)) {
      const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

      const config = await db.siteConfig.upsert({
        where: { key },
        update: { value: stringValue },
        create: { key, value: stringValue },
      });

      results.push(config);
    }

    revalidateSection('SITE_CONFIG');

    return NextResponse.json({
      message: 'Site config updated successfully',
      updated: results.length,
    });
  } catch (error) {
    console.error('Failed to update site config:', error);
    return NextResponse.json({ error: 'Failed to update site config' }, { status: 500 });
  }
}
