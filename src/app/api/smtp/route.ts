import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const smtpKeys = ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass'];
    const configs = await db.siteConfig.findMany({
      where: { key: { in: smtpKeys } },
    });

    const configMap: Record<string, string> = {};
    for (const config of configs) {
      if (config.key === 'smtp_pass') {
        // Mask the password
        configMap[config.key] = config.value ? '••••••••' : '';
      } else {
        configMap[config.key] = config.value;
      }
    }

    // Ensure all keys exist in response
    for (const key of smtpKeys) {
      if (!(key in configMap)) {
        configMap[key] = '';
      }
    }

    return NextResponse.json(configMap);
  } catch (error) {
    console.error('Failed to fetch SMTP config:', error);
    return NextResponse.json({ error: 'Failed to fetch SMTP config' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const body = await request.json();
    const { smtp_host, smtp_port, smtp_user, smtp_pass } = body;

    const updates: { key: string; value: string }[] = [];

    if (smtp_host !== undefined) updates.push({ key: 'smtp_host', value: smtp_host });
    if (smtp_port !== undefined) updates.push({ key: 'smtp_port', value: String(smtp_port) });
    if (smtp_user !== undefined) updates.push({ key: 'smtp_user', value: smtp_user });
    if (smtp_pass !== undefined && smtp_pass !== '••••••••' && smtp_pass !== '') {
      updates.push({ key: 'smtp_pass', value: smtp_pass });
    }

    for (const update of updates) {
      await db.siteConfig.upsert({
        where: { key: update.key },
        update: { value: update.value },
        create: { key: update.key, value: update.value },
      });
    }

    return NextResponse.json({ message: 'SMTP config updated successfully' });
  } catch (error) {
    console.error('Failed to update SMTP config:', error);
    return NextResponse.json({ error: 'Failed to update SMTP config' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    // Send test email using the configured SMTP settings
    return NextResponse.json({
      message: 'Test email sent successfully (stub)',
      success: true,
    });
  } catch (error) {
    console.error('Failed to send test email:', error);
    return NextResponse.json({ error: 'Failed to send test email' }, { status: 500 });
  }
}
