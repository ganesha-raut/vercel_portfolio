import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET() {
  try {
    const testimonials = await db.testimonial.findMany({
      where: { status: 'approved' },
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
    const body = await request.json();
    const { name, role, company, avatar, content, rating } = body;

    if (!name || !content) {
      return NextResponse.json({ error: 'name and content are required' }, { status: 400 });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return NextResponse.json({ error: 'rating must be between 1 and 5' }, { status: 400 });
    }

    const testimonial = await db.testimonial.create({
      data: {
        name: String(name).slice(0, 100),
        role: role ? String(role).slice(0, 100) : '',
        company: company ? String(company).slice(0, 100) : '',
        avatar: avatar || '',
        content: String(content).slice(0, 2000),
        rating: rating ?? 5,
        status: 'pending',
      },
    });

    revalidateSection('TESTIMONIALS');

    return NextResponse.json(testimonial, { status: 201 });
  } catch (error) {
    console.error('Failed to create testimonial:', error);
    return NextResponse.json({ error: 'Failed to create testimonial' }, { status: 500 });
  }
}
