import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { subject, message } = body;

    if (!subject || !message) {
      return NextResponse.json(
        { error: 'Subject and message are required' },
        { status: 400 }
      );
    }

    // Collect all unique emails from subscribers and contact messages
    const subscribers = await db.subscriber.findMany({
      select: { email: true },
    });

    const contactMessages = await db.contactMessage.findMany({
      select: { email: true },
      distinct: ['email'],
    });

    const emailSet = new Set<string>();
    for (const sub of subscribers) {
      emailSet.add(sub.email);
    }
    for (const msg of contactMessages) {
      emailSet.add(msg.email);
    }

    const allEmails = Array.from(emailSet);

    if (allEmails.length === 0) {
      return NextResponse.json(
        { error: 'No email addresses found' },
        { status: 400 }
      );
    }

    // Build HTML email
    const htmlBody = buildAnnouncementEmailHtml(subject, message);

    // Send emails (non-blocking, fire-and-forget)
    let sentCount = 0;
    const sendPromises = allEmails.map(async (email) => {
      try {
        const success = await sendEmail(email, subject, htmlBody);
        if (success) sentCount++;
      } catch (err) {
        console.error(`Failed to send announcement to ${email}:`, err);
      }
    });

    await Promise.allSettled(sendPromises);

    return NextResponse.json({
      message: `Announcement sent to ${sentCount} out of ${allEmails.length} recipients`,
      totalEmails: allEmails.length,
      sentCount,
    });
  } catch (error) {
    console.error('Announcement error:', error);
    return NextResponse.json(
      { error: 'Failed to send announcement' },
      { status: 500 }
    );
  }
}

function buildAnnouncementEmailHtml(subject: string, message: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f9fafb; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #7c3aed, #06b6d4); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">${subject}</h1>
    </div>
    <div style="padding: 30px;">
      ${message}
    </div>
    <div style="background: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">This is an announcement from Ganesh&apos;s Portfolio</p>
    </div>
  </div>
</body>
</html>`;
}
