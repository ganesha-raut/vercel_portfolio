import { NextResponse } from 'next/server';
import { Pool } from 'pg';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const rawUrl = process.env.DATABASE_URL || '';
  const hasDatabaseUrl = Boolean(rawUrl);
  const isWorker =
    typeof globalThis !== 'undefined' &&
    ('Cloudflare' in globalThis ||
      (typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers'));

  let dbHost = '';
  let dbPort = '';
  let dbSearch = '';
  try {
    if (rawUrl) {
      const parsed = new URL(rawUrl);
      dbHost = parsed.hostname;
      dbPort = parsed.port;
      dbSearch = parsed.search;
    }
  } catch {
    dbHost = 'invalid-url';
  }

  let pgDirectOk = false;
  let pgDirectError = '';
  if (rawUrl) {
    const pool = new Pool({
      connectionString: rawUrl,
      max: 1,
      connectionTimeoutMillis: 5000,
      ssl: { rejectUnauthorized: false },
    });
    try {
      await pool.query('SELECT 1');
      pgDirectOk = true;
    } catch (e) {
      const err = e instanceof Error ? e : new Error(String(e));
      pgDirectError = err.message.replace(/:\/\/[^@]+@/g, '://***:***@').slice(0, 300);
    } finally {
      await pool.end().catch(() => {});
    }
  }

  try {
    const projectCount = await db.project.count();
    return NextResponse.json({
      ok: true,
      hasDatabaseUrl,
      isWorker,
      dbHost,
      dbPort,
      dbSearch,
      pgDirectOk,
      pgDirectError,
      projectCount,
    });
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    const safeMessage = err.message.replace(/:\/\/[^@]+@/g, '://***:***@');
    return NextResponse.json(
      {
        ok: false,
        hasDatabaseUrl,
        isWorker,
        dbHost,
        dbPort,
        dbSearch,
        pgDirectOk,
        pgDirectError,
        errorName: err.name,
        errorMessage: safeMessage.slice(0, 500),
      },
      { status: 500 }
    );
  }
}
