import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// POST /api/admin/cms/documents/[id]/restore
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();
    const { versionId } = body;

    if (!versionId) {
      return NextResponse.json({ error: 'versionId is required' }, { status: 400 });
    }

    const versionDoc = await db.documentVersion.findUnique({
      where: { id: versionId }
    });

    if (!versionDoc || versionDoc.documentId !== id) {
      return NextResponse.json({ error: 'Revision not found' }, { status: 404 });
    }

    const currentDoc = await db.document.findUnique({
      where: { id }
    });

    if (!currentDoc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Save the current version to the history list before restoring
    await db.documentVersion.create({
      data: {
        documentId: currentDoc.id,
        version: currentDoc.version,
        title: currentDoc.title,
        content: currentDoc.content,
        excerpt: currentDoc.excerpt,
        coverImage: currentDoc.coverImage,
        category: currentDoc.category,
        tags: currentDoc.tags,
        author: currentDoc.author,
        seoTitle: currentDoc.seoTitle,
        seoDescription: currentDoc.seoDescription,
        seoKeywords: currentDoc.seoKeywords,
        seoCanonical: currentDoc.seoCanonical,
        seoOgImage: currentDoc.seoOgImage,
      }
    });

    // Update the main document with historical values
    const restoredDoc = await db.document.update({
      where: { id },
      data: {
        title: versionDoc.title,
        content: versionDoc.content,
        version: `${versionDoc.version} (Restored)`,
        excerpt: versionDoc.excerpt,
        coverImage: versionDoc.coverImage,
        category: versionDoc.category,
        tags: versionDoc.tags,
        author: versionDoc.author,
        seoTitle: versionDoc.seoTitle,
        seoDescription: versionDoc.seoDescription,
        seoKeywords: versionDoc.seoKeywords,
        seoCanonical: versionDoc.seoCanonical,
        seoOgImage: versionDoc.seoOgImage,
      }
    });

    return NextResponse.json(restoredDoc);
  } catch (error) {
    console.error('Failed to restore document version:', error);
    return NextResponse.json({ error: 'Failed to restore document version' }, { status: 500 });
  }
}
