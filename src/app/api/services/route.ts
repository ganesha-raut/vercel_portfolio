import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

// ── Helpers ────────────────────────────────────────────────────────────────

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

// ── GET /api/services ──────────────────────────────────────────────────────

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: any = {};
    if (status) where.status = status;
    if (category) where.category = category;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    const services = await db.service.findMany({
      orderBy: { order: 'asc' },
      where,
    });

    return NextResponse.json(services.map(parseService));
  } catch (error) {
    console.error('Failed to fetch services:', error);
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
  }
}

// ── POST /api/services ─────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { title, slug } = body;

    if (!title) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 });
    }

    const proposedSlug = slugify(slug || title);
    if (!proposedSlug) {
      return NextResponse.json({ error: 'A valid slug could not be generated' }, { status: 400 });
    }

    const existing = await db.service.findUnique({ where: { slug: proposedSlug } });
    if (existing) {
      return NextResponse.json({ error: 'Slug must be unique. This slug is already in use.' }, { status: 400 });
    }

    const serialized = serializeService(body);

    const service = await db.service.create({
      data: {
        title,
        slug: proposedSlug,
        shortDescription: serialized.shortDescription || '',
        longDescription: serialized.longDescription || '',
        description: serialized.shortDescription || serialized.description || '',
        category: serialized.category || '',
        icon: serialized.icon || '',
        featuredImage: serialized.featuredImage || '',
        posterImage: serialized.featuredImage || serialized.posterImage || '',
        galleryImages: serialized.galleryImages || '[]',
        video: serialized.video || '',
        badge: serialized.badge || '',
        isPopular: serialized.isPopular ?? false,
        popular: serialized.isPopular ?? serialized.popular ?? false,
        order: serialized.order ?? 0,
        status: serialized.status || 'draft',
        startingPrice: serialized.startingPrice || '',
        price: serialized.startingPrice || serialized.price || '',
        currency: serialized.currency || 'USD',
        deliveryTime: serialized.deliveryTime || '',
        heroData: serialized.heroData || '{}',
        features: serialized.features || '[]',
        benefits: serialized.benefits || '[]',
        process: serialized.process || '[]',
        pricingPlans: serialized.pricingPlans || '[]',
        techStack: serialized.techStack || '[]',
        relatedProjects: serialized.relatedProjects || '[]',
        serviceTestimonials: serialized.serviceTestimonials || '[]',
        faqs: serialized.faqs || '[]',
        ctaData: serialized.ctaData || '{}',
        seoTitle: serialized.seoTitle || '',
        seoDescription: serialized.seoDescription || '',
        seoKeywords: serialized.seoKeywords || '',
        seoCanonical: serialized.seoCanonical || '',
        seoOgImage: serialized.seoOgImage || '',
        seoTwitterCard: serialized.seoTwitterCard || 'summary_large_image',
        seoRobots: serialized.seoRobots || 'index,follow',
        seoJsonLd: serialized.seoJsonLd || '{}',
        publishedAt: serialized.status === 'published' ? new Date() : null,
      },
    });

    revalidateSection('SERVICES');

    return NextResponse.json(parseService(service), { status: 201 });
  } catch (error) {
    console.error('Failed to create service:', error);
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
  }
}
