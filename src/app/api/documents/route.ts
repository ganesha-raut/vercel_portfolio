import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET /api/documents
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // "page" or "blog"
    const featured = searchParams.get('featured') === 'true';

    const where: any = {
      status: 'published'
    };

    if (type) {
      where.type = type;
    }
    
    if (featured) {
      where.featured = true;
    }

    const documents = await db.document.findMany({
      where,
      orderBy: [
        { featured: 'desc' },
        { publishedAt: 'desc' }
      ],
      select: {
        id: true,
        type: true,
        key: true,
        title: true,
        slug: true,
        excerpt: true,
        coverImage: true,
        category: true,
        tags: true,
        author: true,
        featured: true,
        publishedAt: true,
        updatedAt: true,
        // Omit content from list query
      }
    });

    return NextResponse.json(documents);
  } catch (error) {
    console.error('Failed to list public documents:', error);
    return NextResponse.json({ error: 'Failed to retrieve documents' }, { status: 500 });
  }
}
