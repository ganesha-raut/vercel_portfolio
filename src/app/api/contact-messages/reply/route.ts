import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail, buildReplyEmailHtml } from '@/lib/email';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { id, reply } = body;

    if (!id || !reply) {
      return NextResponse.json(
        { error: 'Message ID and reply text are required' },
        { status: 400 }
      );
    }

    const existing = await db.contactMessage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: 'Message not found' },
        { status: 404 }
      );
    }

    // Update message with reply and mark as read
    const updated = await db.contactMessage.update({
      where: { id },
      data: {
        reply,
        repliedAt: new Date(),
        read: true,
      },
    });

    // Send reply email (non-blocking, skip if SMTP not configured)
    sendEmail(
      existing.email,
      `Re: ${existing.subject}`,
      buildReplyEmailHtml(existing.name, existing.subject, reply)
    ).catch((err) => {
      console.error('Failed to send reply email:', err);
    });

    return NextResponse.json({
      message: 'Reply sent successfully!',
      data: updated,
    });
  } catch (error) {
    console.error('Reply error:', error);
    return NextResponse.json(
      { error: 'Failed to send reply' },
      { status: 500 }
    );
  }
}
