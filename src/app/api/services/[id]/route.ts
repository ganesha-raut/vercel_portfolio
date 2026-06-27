import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';
import { revalidateTag } from 'next/cache';

// ── Helpers ────────────────────────────────────────────────────────────────

function parseService(s: any) {
  return {
    ...s,
    galleryImages: safeJsonParse<string[]>(s.galleryImages, []),
    heroData: safeJsonParse(s.heroData, {}),
    features: safeJsonParse(s.features, []),
    benefits: safeJsonParse(s.benefits, []),
    process: safeJsonParse(s.process, []),
    pricingPlans: safeJsonParse(s.pricingPlans, []),
    techStack: safeJsonParse(s.techStack, []),
    relatedProjects: safeJsonParse<string[]>(s.relatedProjects, []),
    serviceTestimonials: safeJsonParse(s.serviceTestimonials, []),
    faqs: safeJsonParse(s.faqs, []),
    ctaData: safeJsonParse(s.ctaData, {}),
    seoJsonLd: safeJsonParse(s.seoJsonLd, {}),
  };
}

function serializeService(body: any) {
  const jsonFields = [
    'galleryImages', 'heroData', 'features', 'benefits', 'process',
    'pricingPlans', 'techStack', 'relatedProjects', 'serviceTestimonials',
    'faqs', 'ctaData', 'seoJsonLd',
  ];
  const data: any = { ...body };
  for (const field of jsonFields) {
    if (field in data) {
      data[field] = typeof data[field] === 'string'
        ? data[field]
        : JSON.stringify(data[field] ?? (field.endsWith('Data') ? {} : []));
    }
  }
  return data;
}

// ── GET /api/services/[id] ─────────────────────────────────────────────────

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

// ── PUT /api/services/[id] ─────────────────────────────────────────────────

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();
    const serialized = serializeService(body);

    const existing = await db.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }

    const updateData: any = {};

    // Direct scalar fields
    const directFields = [
      'title', 'shortDescription', 'longDescription', 'category', 'icon',
      'featuredImage', 'video', 'badge', 'isPopular', 'order', 'status',
      'startingPrice', 'currency', 'deliveryTime',
      'seoTitle', 'seoDescription', 'seoKeywords', 'seoCanonical',
      'seoOgImage', 'seoTwitterCard', 'seoRobots',
    ];
    for (const f of directFields) {
      if (f in serialized) updateData[f] = serialized[f];
    }

    // Sync legacy fields
    if ('shortDescription' in serialized) updateData.description = serialized.shortDescription;
    if ('featuredImage' in serialized) updateData.posterImage = serialized.featuredImage;
    if ('startingPrice' in serialized) updateData.price = serialized.startingPrice;
    if ('isPopular' in serialized) updateData.popular = serialized.isPopular;

    // JSON fields
    const jsonFields = [
      'galleryImages', 'heroData', 'features', 'benefits', 'process',
      'pricingPlans', 'techStack', 'relatedProjects', 'serviceTestimonials',
      'faqs', 'ctaData', 'seoJsonLd',
    ];
    for (const f of jsonFields) {
      if (f in serialized) updateData[f] = serialized[f];
    }

    // Handle publishedAt timestamp
    if (serialized.status === 'published' && !existing.publishedAt) {
      updateData.publishedAt = new Date();
    }

    const updated = await db.service.update({ where: { id }, data: updateData });

    revalidateSection('SERVICES');
    // @ts-ignore
    revalidateTag(`service-${existing.slug}`);

    return NextResponse.json(parseService(updated));
  } catch (error) {
    console.error('Failed to update service:', error);
    return NextResponse.json({ error: 'Failed to update service' }, { status: 500 });
  }
}

// ── DELETE /api/services/[id] ──────────────────────────────────────────────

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
    // @ts-ignore
    revalidateTag(`service-${existing.slug}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete service:', error);
    return NextResponse.json({ error: 'Failed to delete service' }, { status: 500 });
  }
}
