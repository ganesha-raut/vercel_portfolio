import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

function parseService(s: {
  id: string;
  title: string;
  description: string;
  icon: string;
  posterImage: string;
  price: string;
  features: string;
  popular: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...s,
    posterImage: s.posterImage || '',
    features: safeJsonParse<string[]>(s.features, []),
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const service = await db.service.findUnique({ where: { id } });

    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    return NextResponse.json(parseService(service));
  } catch (error) {
    console.error('Failed to fetch service:', error);
    return NextResponse.json({ error: 'Failed to fetch service' }, { status: 500 });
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

    const existing = await db.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'title',
      'description',
      'icon',
      'posterImage',
      'price',
      'popular',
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
      const duplicate = await db.service.findFirst({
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

    if (body.features !== undefined) {
      updateData.features = Array.isArray(body.features) ? JSON.stringify(body.features) : body.features;
    }

    const service = await db.service.update({
      where: { id },
      data: updateData,
    });

    revalidateSection('SERVICES');

    return NextResponse.json(parseService(service));
  } catch (error) {
    console.error('Failed to update service:', error);
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 });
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

    const existing = await db.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    await db.service.delete({ where: { id } });

    revalidateSection('SERVICES');

    return NextResponse.json({ message: 'Service deleted successfully' });
  } catch (error) {
    console.error('Failed to delete service:', error);
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }
}
