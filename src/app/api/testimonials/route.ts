import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function GET() {
  try {
    const testimonials = await db.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(testimonials);
  } catch (error) {
    console.error('Failed to fetch testimonials:', error);
    return NextResponse.json({ error: 'Failed to fetch testimonials' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { name, role, company, avatar, content, rating } = body;

    if (!name || !role || !content) {
      return NextResponse.json({ error: 'name, role, and content are required' }, { status: 400 });
    }

    const testimonial = await db.testimonial.create({
      data: {
        name,
        role,
        company: company || '',
        avatar: avatar || '',
        content,
        rating: rating ?? 5,
      },
    });

    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    console.error('Failed to create testimonial:', error);
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
  }
}
