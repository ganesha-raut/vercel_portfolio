import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// Helper to slugify text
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

// GET /api/admin/cms/documents
export async function GET(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // "page" or "blog"

    const where: any = {};
    if (type) {
      where.type = type;
    }

    const documents = await db.document.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        type: true,
        key: true,
        title: true,
        slug: true,
        version: true,
        status: true,
        excerpt: true,
        coverImage: true,
        category: true,
        tags: true,
        author: true,
        featured: true,
        publishedAt: true,
        updatedAt: true,
        createdAt: true,
        // Omit content from lists for faster fetching
      }
    });

    return NextResponse.json(documents);
  } catch (error) {
    console.error('Failed to list CMS documents:', error);
    return NextResponse.json({ error: 'Failed to retrieve documents' }, { status: 500 });
  }
}

// POST /api/admin/cms/documents
export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { title, type, content, status, excerpt, coverImage, category, tags, author, featured, seoTitle, seoDescription, seoKeywords, seoCanonical, seoOgImage } = body;

    if (!title || !type) {
      return NextResponse.json({ error: 'Title and type are required' }, { status: 400 });
    }

    const baseSlug = slugify(body.slug || title);
    if (!baseSlug) {
      return NextResponse.json({ error: 'Could not generate a valid slug' }, { status: 400 });
    }

    // Check unique slug
    const existingSlug = await db.document.findFirst({ where: { slug: baseSlug } });
    let finalSlug = baseSlug;
    if (existingSlug) {
      // Append random suffix to slug if conflict
      finalSlug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;
    }

    // Set key based on type and slug to keep it unique
    const finalKey = type === 'page' ? finalSlug : `blog-${finalSlug}`;

    const document = await db.document.create({
      data: {
        type,
        key: finalKey,
        title,
        slug: finalSlug,
        content: content || '',
        status: status || 'draft',
        version: body.version || '1.0',
        excerpt: excerpt || '',
        coverImage: coverImage || '',
        category: category || '',
        tags: tags || '[]',
        author: author || 'Ganesh Raut',
        featured: !!featured,
        seoTitle: seoTitle || title,
        seoDescription: seoDescription || excerpt || '',
        seoKeywords: seoKeywords || '',
        seoCanonical: seoCanonical || '',
        seoOgImage: seoOgImage || coverImage || '',
        publishedAt: status === 'published' ? new Date() : null,
      }
    });

    return NextResponse.json(document);
  } catch (error) {
    console.error('Failed to create CMS document:', error);
    return NextResponse.json({ error: 'Failed to create document' }, { status: 500 });
  }
}
