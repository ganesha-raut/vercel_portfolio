import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // Check if any admin user has 2FA enabled
    const admin = await db.user.findFirst({
      where: { role: 'admin', twoFactorEnabled: true },
      select: { twoFactorEnabled: true },
    });

    return NextResponse.json({ twoFactorEnabled: !!admin?.twoFactorEnabled });
  } catch (error) {
    console.error('Failed to check 2FA status:', error);
    // Default to false on error — don't block access
    return NextResponse.json({ twoFactorEnabled: false });
  }
}
