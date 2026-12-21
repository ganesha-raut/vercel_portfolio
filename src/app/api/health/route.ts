import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
  const isWorker =
    typeof globalThis !== 'undefined' &&
    ('Cloudflare' in globalThis ||
      (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'));

  try {
    const projectCount = await db.project.count();
    return NextResponse.json({
      ok: true,
      hasDatabaseUrl,
      isWorker,
      projectCount,
    });
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    // Strip any credentials if present in error message
    const safeMessage = err.message.replace(/:\/\/[^@]+@/g, '://***:***@');
    return NextResponse.json(
      {
        ok: false,
        hasDatabaseUrl,
        isWorker,
        errorName: err.name,
        errorMessage: safeMessage.slice(0, 500),
      },
      { status: 500 }
    );
  }
}
