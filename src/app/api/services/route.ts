import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { revalidateSection } from '@/lib/cache-utils';

export async function GET() {
  try {
    const services = await db.service.findMany({
      orderBy: { order: 'asc' },
    });

    const parsed = services.map((s) => ({
      ...s,
      features: safeJsonParse<string[]>(s.features, []),
    }));

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Failed to fetch services:', error);
    return NextResponse.json({ error: 'Failed to fetch services' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { title, description, icon, posterImage, price, features, popular, order } = body;

    if (!title || !description) {
      return NextResponse.json({ error: 'title and description are required' }, { status: 400 });
    }

    const service = await db.service.create({
      data: {
        title,
        description,
        icon: icon || '',
        posterImage: posterImage || '',
        price: price || '',
        features: Array.isArray(features) ? JSON.stringify(features) : features || '[]',
        popular: popular ?? false,
        order: order ?? 0,
      },
    });

    revalidateSection('SERVICES');

    return NextResponse.json({
      ...service,
      features: safeJsonParse<string[]>(service.features, []),
    }, { status: 201 });
  } catch (error) {
    console.error('Failed to create service:', error);
    return NextResponse.json({ error: 'Failed to create service' }, { status: 500 });
  }
}
