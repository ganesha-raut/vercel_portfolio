import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// NO CACHING - Always fresh data
export const revalidate = 0;
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const certificates = await db.certificate.findMany({
      orderBy: { order: 'asc' },
    });

    const response = NextResponse.json(certificates);

    // Prevent all caching
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');

    return response;
  } catch (error) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json({ error: 'Failed to fetch certificates' }, { status: 500 });
  }
}
