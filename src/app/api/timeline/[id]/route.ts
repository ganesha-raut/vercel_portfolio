import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const entry = await db.timeline.findUnique({ where: { id } });

    if (!entry) {
      return NextResponse.json({ error: 'Timeline entry not found' }, { status: 404 });
    }

    return NextResponse.json(entry);
  } catch (error) {
    console.error('Failed to fetch timeline entry:', error);
    return NextResponse.json({ error: 'Failed to fetch timeline entry' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();

    const existing = await db.timeline.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Timeline entry not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const allowedFields = ['year', 'title', 'description', 'achievements', 'skills', 'order'];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const entry = await db.timeline.update({
      where: { id },
      data: updateData,
    });

    revalidateSection('TIMELINE');

    return NextResponse.json(entry);
  } catch (error) {
    console.error('Failed to update timeline entry:', error);
    return NextResponse.json({ error: 'Failed to update timeline entry' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;

    const existing = await db.timeline.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Timeline entry not found' }, { status: 404 });
    }

    await db.timeline.delete({ where: { id } });

    revalidateSection('TIMELINE');

    return NextResponse.json({ message: 'Timeline entry deleted successfully' });
  } catch (error) {
    console.error('Failed to delete timeline entry:', error);
    return NextResponse.json({ error: 'Failed to delete timeline entry' }, { status: 500 });
  }
}
