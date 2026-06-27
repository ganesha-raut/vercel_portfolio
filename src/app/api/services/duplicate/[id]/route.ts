import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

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

// POST /api/services/duplicate/[id]
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const original = await db.service.findUnique({ where: { id } });
    if (!original) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    // Generate a unique slug for the copy
    const baseSlug = slugify(`${original.title} copy`);
    let newSlug = baseSlug;
    let counter = 1;
    while (await db.service.findUnique({ where: { slug: newSlug } })) {
      newSlug = `${baseSlug}-${counter++}`;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, createdAt: _c, updatedAt: _u, publishedAt: _p, ...rest } = original;

    const duplicate = await db.service.create({
      data: {
        ...rest,
        title: `${original.title} (Copy)`,
        slug: newSlug,
        status: 'draft',
        publishedAt: null,
        order: original.order + 1,
      },
    });

    revalidateSection('SERVICES');

    return NextResponse.json({
      ...duplicate,
      features: safeJsonParse(duplicate.features, []),
    }, { status: 201 });
  } catch (error) {
    console.error('Failed to duplicate service:', error);
    return NextResponse.json({ error: 'Failed to duplicate service' }, { status: 500 });
  }
}
