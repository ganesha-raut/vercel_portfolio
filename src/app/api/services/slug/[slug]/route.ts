import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const service = await db.service.findUnique({ where: { slug } });
    if (!service) {
      return NextResponse.json({ error: 'Service not found' }, { status: 404 });
    }
    return NextResponse.json(parseService(service));
  } catch (error) {
    console.error('Failed to fetch service by slug:', error);
    return NextResponse.json({ error: 'Failed to fetch service' }, { status: 500 });
  }
}
