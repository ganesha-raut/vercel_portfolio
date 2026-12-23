import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail, buildConfirmationEmailHtml, buildAdminNotificationEmailHtml } from '@/lib/email';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    const contactMessage = await db.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
      },
    });

    // Send confirmation email (non-blocking, skip if SMTP not configured)
    sendEmail(
      email,
      'Thanks for reaching out!',
      buildConfirmationEmailHtml(name, subject, message)
    ).catch((err) => {
      console.error('Failed to send confirmation email:', err);
    });

    // Notify the admin via email
    const siteConfig = await db.siteConfig.findFirst({ where: { key: 'smtp_user' } });
    if (siteConfig?.value) {
      sendEmail(
        siteConfig.value,
        `New Message from ${name}: ${subject}`,
        buildAdminNotificationEmailHtml(name, email, subject, message)
      ).catch((err) => console.error('Failed to send admin notification:', err));
    }

    return NextResponse.json(
      { message: 'Message sent successfully!', id: contactMessage.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!await getAuthenticatedAdmin(request)) return unauthorizedResponse();
    const messages = await db.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(messages, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Fetch messages error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}
