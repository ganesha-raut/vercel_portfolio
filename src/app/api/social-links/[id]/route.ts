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
    const socialLink = await db.socialLink.findUnique({ where: { id } });

    if (!socialLink) {
      return NextResponse.json({ error: 'Social link not found' }, { status: 404 });
    }

    return NextResponse.json(socialLink);
  } catch (error) {
    console.error('Failed to fetch social link:', error);
    return NextResponse.json({ error: 'Failed to fetch social link' }, { status: 500 });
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

    const existing = await db.socialLink.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Social link not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const allowedFields = ['platform', 'url', 'icon', 'order', 'visible'];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const socialLink = await db.socialLink.update({
      where: { id },
      data: updateData,
    });

    revalidateSection('SOCIAL_LINKS');

    return NextResponse.json(socialLink);
  } catch (error) {
    console.error('Failed to update social link:', error);
    return NextResponse.json({ error: 'Failed to update social link' }, { status: 500 });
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

    const existing = await db.socialLink.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Social link not found' }, { status: 404 });
    }

    await db.socialLink.delete({ where: { id } });

    revalidateSection('SOCIAL_LINKS');

    return NextResponse.json({ message: 'Social link deleted successfully' });
  } catch (error) {
    console.error('Failed to delete social link:', error);
    return NextResponse.json({ error: 'Failed to delete social link' }, { status: 500 });
  }
}
