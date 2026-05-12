import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, id } = body;

    // For now, just return success - in production this would track analytics
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to track' }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Return aggregated stats
    const { db } = await import('@/lib/db');

    const projectCount = await db.project.count();
    const certificateCount = await db.certificate.count();
    const messageCount = await db.contactMessage.count();

    return NextResponse.json({
      projects: projectCount,
      certificates: certificateCount,
      messages: messageCount,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
