import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

// POST /api/services/bulk
// Body: { action: 'delete' | 'publish' | 'archive' | 'draft', ids: string[] }
export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { action, ids } = await request.json();

    if (!action || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: 'action and ids are required' }, { status: 400 });
    }

    switch (action) {
      case 'delete':
        await db.service.deleteMany({ where: { id: { in: ids } } });
        break;

      case 'publish':
        await db.service.updateMany({
          where: { id: { in: ids } },
          data: { status: 'published', publishedAt: new Date() },
        });
        break;

      case 'archive':
        await db.service.updateMany({
          where: { id: { in: ids } },
          data: { status: 'archived' },
        });
        break;

      case 'draft':
        await db.service.updateMany({
          where: { id: { in: ids } },
          data: { status: 'draft' },
        });
        break;

      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    revalidateSection('SERVICES');

    return NextResponse.json({ success: true, action, count: ids.length });
  } catch (error) {
    console.error('Failed to bulk operation:', error);
    return NextResponse.json({ error: 'Bulk operation failed' }, { status: 500 });
  }
}
