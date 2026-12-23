import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail, buildWelcomeEmailHtml } from '@/lib/email';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    // Check if already subscribed
    const existing = await db.subscriber.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { message: 'Already subscribed!' },
        { status: 200 }
      );
    }

    // Create subscriber
    await db.subscriber.create({
      data: { email },
    });

    // Send welcome email (non-blocking, skip if SMTP not configured)
    sendEmail(
      email,
      'Welcome to Ganesh\'s Newsletter!',
      buildWelcomeEmailHtml(email)
    ).catch((err) => {
      console.error('Failed to send welcome email:', err);
    });

    return NextResponse.json(
      { message: 'Subscribed successfully!' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Subscribe error:', error);
    return NextResponse.json(
      { error: 'Failed to subscribe' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!await getAuthenticatedAdmin(request)) return unauthorizedResponse();
    const subscribers = await db.subscriber.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(subscribers, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Fetch subscribers error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscribers' },
      { status: 500 }
    );
  }
}
