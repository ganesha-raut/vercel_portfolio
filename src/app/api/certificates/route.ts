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

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { title, organization, issueDate, image, verifyUrl, skills, order } = body;

    if (!title || !organization || !issueDate) {
      return NextResponse.json({ error: 'title, organization, and issueDate are required' }, { status: 400 });
    }

    const certificate = await db.certificate.create({
      data: {
        title,
        organization,
        issueDate,
        image: image || '',
        verifyUrl: verifyUrl || '',
        skills: skills || '',
        order: order ?? 0,
      },
    });

    revalidateSection('CERTIFICATES');

    return NextResponse.json(certificate, { status: 201 });
  } catch (error) {
    console.error('Failed to create certificate:', error);
    return NextResponse.json({ error: 'Failed to create certificate' }, { status: 500 });
  }
}
