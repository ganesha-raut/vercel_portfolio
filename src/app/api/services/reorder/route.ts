import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

// POST /api/services/reorder
// Body: { items: [{ id: string, order: number }] }
export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { items } = await request.json();

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'items must be an array' }, { status: 400 });
    }

    await Promise.all(
      items.map(({ id, order }: { id: string; order: number }) =>
        db.service.update({ where: { id }, data: { order } })
      )
    );

    revalidateSection('SERVICES');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to reorder services:', error);
    return NextResponse.json({ error: 'Failed to reorder services' }, { status: 500 });
  }
}
