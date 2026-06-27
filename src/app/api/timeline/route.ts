import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET() {
  try {
    const timeline = await db.timeline.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(timeline);
  } catch (error) {
    console.error('Failed to fetch timeline:', error);
    return NextResponse.json({ error: 'Failed to fetch timeline' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { year, title, description, achievements, skills, order } = body;

    if (!year || !title || !description) {
      return NextResponse.json({ error: 'year, title, and description are required' }, { status: 400 });
    }

    const entry = await db.timeline.create({
      data: {
        year,
        title,
        description,
        achievements: achievements || '[]',
        skills: skills || '[]',
        order: order ?? 0,
      },
    });

    revalidateSection('TIMELINE');

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error('Failed to create timeline entry:', error);
    return NextResponse.json({ error: 'Failed to create timeline entry' }, { status: 500 });
  }
}
