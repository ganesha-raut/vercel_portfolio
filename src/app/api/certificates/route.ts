import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET() {
  try {
    const certificates = await db.certificate.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(certificates);
  } catch (error) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json({ error: 'Failed to fetch certificates' }, { status: 500 });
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

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const {
      title,
      slug,
      organization,
      issueDate,
      image,
      verifyUrl,
      skills,
      order,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = body;

    if (!title || !organization || !issueDate) {
      return NextResponse.json({ error: 'title, organization, and issueDate are required' }, { status: 400 });
    }

    const proposedSlug = slugify(slug || title);
    if (!proposedSlug) {
      return NextResponse.json({ error: 'A valid slug could not be generated' }, { status: 400 });
    }

    const existing = await db.certificate.findUnique({ where: { slug: proposedSlug } });
    if (existing) {
      return NextResponse.json({ error: 'Slug must be unique. This slug is already in use.' }, { status: 400 });
    }

    const certificate = await db.certificate.create({
      data: {
        title,
        slug: proposedSlug,
        organization,
        issueDate,
        image: image || '',
        verifyUrl: verifyUrl || '',
        skills: skills || '',
        order: order ?? 0,
        seoTitle: seoTitle || '',
        seoDescription: seoDescription || '',
        seoKeywords: seoKeywords || '',
      },
    });

    revalidateSection('CERTIFICATES');

    return NextResponse.json(certificate, { status: 201 });
  } catch (error) {
    console.error('Failed to create certificate:', error);
    return NextResponse.json({ error: 'Failed to create certificate' }, { status: 500 });
  }
}
