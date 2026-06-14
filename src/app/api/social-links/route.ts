import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const showAll = searchParams.get('all') === 'true';

    const socialLinks = await db.socialLink.findMany({
      where: showAll ? {} : { visible: true },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(socialLinks);
  } catch (error) {
    console.error('Failed to fetch social links:', error);
    return NextResponse.json({ error: 'Failed to fetch social links' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { platform, url, icon, order, visible } = body;

    if (!platform || !url) {
      return NextResponse.json({ error: 'platform and url are required' }, { status: 400 });
    }

    const socialLink = await db.socialLink.create({
      data: {
        platform,
        url,
        icon: icon || '',
        order: order ?? 0,
        visible: visible ?? true,
      },
    });

    revalidateSection('SOCIAL_LINKS');

    return NextResponse.json(socialLink, { status: 201 });
  } catch (error) {
    console.error('Failed to create social link:', error);
    return NextResponse.json({ error: 'Failed to create social link' }, { status: 500 });
  }
}
