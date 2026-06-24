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
    const certificate = await db.certificate.findUnique({ where: { id } });

    if (!certificate) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    return NextResponse.json(certificate);
  } catch (error) {
    console.error('Failed to fetch certificate:', error);
    return NextResponse.json({ error: 'Failed to fetch certificate' }, { status: 500 });
  }
}

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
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

    const existing = await db.certificate.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'title',
      'organization',
      'issueDate',
      'image',
      'verifyUrl',
      'skills',
      'order',
      'seoTitle',
      'seoDescription',
      'seoKeywords',
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Handle slug update with uniqueness checks
    if (body.slug !== undefined) {
      const cleanSlug = slugify(body.slug || body.title || existing.title);
      if (!cleanSlug) {
        return NextResponse.json({ error: 'A valid slug could not be generated' }, { status: 400 });
      }
      const duplicate = await db.certificate.findFirst({
        where: {
          slug: cleanSlug,
          id: { not: id },
        },
      });
      if (duplicate) {
        return NextResponse.json({ error: 'Slug must be unique. This slug is already in use.' }, { status: 400 });
      }
      updateData.slug = cleanSlug;
    }

    const certificate = await db.certificate.update({
      where: { id },
      data: updateData,
    });

    revalidateSection('CERTIFICATES');

    return NextResponse.json(certificate);
  } catch (error) {
    console.error('Failed to update certificate:', error);
    return NextResponse.json({ error: 'Failed to update certificate' }, { status: 500 });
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

    const existing = await db.certificate.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
    }

    await db.certificate.delete({ where: { id } });

    revalidateSection('CERTIFICATES');

    return NextResponse.json({ message: 'Certificate deleted successfully' });
  } catch (error) {
    console.error('Failed to delete certificate:', error);
    return NextResponse.json({ error: 'Failed to delete certificate' }, { status: 500 });
  }
}
