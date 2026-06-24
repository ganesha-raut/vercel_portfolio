import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET() {
  try {
    const projects = await db.project.findMany({
      orderBy: { order: 'asc' },
    });

    const parsed = projects.map((p) => ({
      ...p,
      techStack: safeJsonParse<string[]>(p.techStack, []),
      features: safeJsonParse<string[]>(p.features, []),
      images: safeJsonParse<string[]>(p.images, []),
    }));

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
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
      description,
      category,
      image,
      techStack,
      features,
      images,
      githubUrl,
      liveUrl,
      readme,
      views,
      likes,
      featured,
      order,
      seoTitle,
      seoDescription,
      seoKeywords,
    } = body;

    if (!title || !description || !category || !image) {
      return NextResponse.json({ error: 'title, description, category, and image are required' }, { status: 400 });
    }

    const proposedSlug = slugify(slug || title);
    if (!proposedSlug) {
      return NextResponse.json({ error: 'A valid slug could not be generated' }, { status: 400 });
    }

    const existing = await db.project.findUnique({ where: { slug: proposedSlug } });
    if (existing) {
      return NextResponse.json({ error: 'Slug must be unique. This slug is already in use.' }, { status: 400 });
    }

    const project = await db.project.create({
      data: {
        title,
        slug: proposedSlug,
        description,
        category,
        image,
        techStack: Array.isArray(techStack) ? JSON.stringify(techStack) : techStack || '[]',
        features: Array.isArray(features) ? JSON.stringify(features) : features || '[]',
        images: Array.isArray(images) ? JSON.stringify(images) : images || '[]',
        githubUrl: githubUrl || '',
        liveUrl: liveUrl || '',
        readme: readme || '',
        views: views ?? 0,
        likes: likes ?? 0,
        featured: featured ?? false,
        order: order ?? 0,
        seoTitle: seoTitle || '',
        seoDescription: seoDescription || '',
        seoKeywords: seoKeywords || '',
      },
    });

    revalidateSection('PROJECTS');

    return NextResponse.json({
      ...project,
      techStack: safeJsonParse<string[]>(project.techStack, []),
      features: safeJsonParse<string[]>(project.features, []),
      images: safeJsonParse<string[]>(project.images, []),
    }, { status: 201 });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}
