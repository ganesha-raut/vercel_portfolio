import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

function parseProject(p: {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  images: string;
  techStack: string;
  features: string;
  githubUrl: string;
  liveUrl: string;
  readme: string;
  views: number;
  likes: number;
  featured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    ...p,
    techStack: safeJsonParse<string[]>(p.techStack, []),
    features: safeJsonParse<string[]>(p.features, []),
    images: safeJsonParse<string[]>(p.images, []),
  };
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const project = await db.project.findUnique({ where: { id } });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json(parseProject(project));
  } catch (error) {
    console.error('Failed to fetch project:', error);
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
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

    const existing = await db.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      'title',
      'description',
      'category',
      'image',
      'githubUrl',
      'liveUrl',
      'readme',
      'views',
      'likes',
      'featured',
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
      const duplicate = await db.project.findFirst({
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

    // Handle JSON fields
    if (body.techStack !== undefined) {
      updateData.techStack = Array.isArray(body.techStack) ? JSON.stringify(body.techStack) : body.techStack;
    }
    if (body.features !== undefined) {
      updateData.features = Array.isArray(body.features) ? JSON.stringify(body.features) : body.features;
    }
    if (body.images !== undefined) {
      updateData.images = Array.isArray(body.images) ? JSON.stringify(body.images) : body.images;
    }

    const project = await db.project.update({
      where: { id },
      data: updateData,
    });

    revalidateSection('PROJECTS');

    return NextResponse.json(parseProject(project));
  } catch (error) {
    console.error('Failed to update project:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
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

    const existing = await db.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await db.project.delete({ where: { id } });

    revalidateSection('PROJECTS');

    return NextResponse.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Failed to delete project:', error);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }
}
