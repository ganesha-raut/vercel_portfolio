import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

// GET /api/admin/cms/documents/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const document = await db.document.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    return NextResponse.json(document);
  } catch (error) {
    console.error('Failed to get document:', error);
    return NextResponse.json({ error: 'Failed to retrieve document' }, { status: 500 });
  }
}

// PUT /api/admin/cms/documents/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();

    const currentDoc = await db.document.findUnique({
      where: { id }
    });

    if (!currentDoc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    // Auto-save flag to avoid creating a new revision history item for every minor character stroke in autosave
    const isAutosave = body.isAutosave === true;

    // Save previous version to history if not an autosave, or if content actually changed
    if (!isAutosave && (currentDoc.content !== body.content || currentDoc.title !== body.title)) {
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
    }

    // Prepare update data
    const updateData: any = {
      title: body.title !== undefined ? body.title : currentDoc.title,
      content: body.content !== undefined ? body.content : currentDoc.content,
      status: body.status !== undefined ? body.status : currentDoc.status,
      version: body.version !== undefined ? body.version : currentDoc.version,
      excerpt: body.excerpt !== undefined ? body.excerpt : currentDoc.excerpt,
      coverImage: body.coverImage !== undefined ? body.coverImage : currentDoc.coverImage,
      category: body.category !== undefined ? body.category : currentDoc.category,
      tags: body.tags !== undefined ? body.tags : currentDoc.tags,
      author: body.author !== undefined ? body.author : currentDoc.author,
      featured: body.featured !== undefined ? !!body.featured : currentDoc.featured,
      seoTitle: body.seoTitle !== undefined ? body.seoTitle : currentDoc.seoTitle,
      seoDescription: body.seoDescription !== undefined ? body.seoDescription : currentDoc.seoDescription,
      seoKeywords: body.seoKeywords !== undefined ? body.seoKeywords : currentDoc.seoKeywords,
      seoCanonical: body.seoCanonical !== undefined ? body.seoCanonical : currentDoc.seoCanonical,
      seoOgImage: body.seoOgImage !== undefined ? body.seoOgImage : currentDoc.seoOgImage,
    };

    // If status changed to published and it wasn't published before, set publishedAt
    if (body.status === 'published' && currentDoc.status !== 'published') {
      updateData.publishedAt = new Date();
    }

    const updatedDoc = await db.document.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json(updatedDoc);
  } catch (error) {
    console.error('Failed to update document:', error);
    return NextResponse.json({ error: 'Failed to update document' }, { status: 500 });
  }
}

// DELETE /api/admin/cms/documents/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    await db.document.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Failed to delete document:', error);
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}
