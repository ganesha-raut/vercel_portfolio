import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET() {
  try {
    const skills = await db.skill.findMany({
      orderBy: [{ category: 'asc' }, { order: 'asc' }],
    });

    // Group by category
    const grouped = skills.reduce<Record<string, typeof skills>>((acc, skill) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    }, {});

    return NextResponse.json({ skills, grouped });
  } catch (error) {
    console.error('Failed to fetch skills:', error);
    return NextResponse.json({ error: 'Failed to fetch skills' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { name, category, icon, level, order } = body;

    if (!name || !category) {
      return NextResponse.json({ error: 'name and category are required' }, { status: 400 });
    }

    const skill = await db.skill.create({
      data: {
        name,
        category,
        icon: icon || '',
        level: level ?? 50,
        order: order ?? 0,
      },
    });

    revalidateSection('SKILLS');

    return NextResponse.json(skill, { status: 201 });
  } catch (error) {
    console.error('Failed to create skill:', error);
    return NextResponse.json({ error: 'Failed to create skill' }, { status: 500 });
  }
}
