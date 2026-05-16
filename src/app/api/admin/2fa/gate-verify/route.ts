import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyTOTP } from '@/lib/totp';

export async function POST(request: Request) {
  try {
    const { code } = await request.json();

    if (!code || typeof code !== 'string' || code.length !== 6) {
      return NextResponse.json({ success: false, error: 'Invalid code format' }, { status: 400 });
    }

    // Get the admin user with 2FA enabled
    const admin = await db.user.findFirst({
      where: { role: 'admin', twoFactorEnabled: true },
    });

    if (!admin || !admin.totpSecret) {
      // If no admin with 2FA, allow access (2FA not set up yet)
      return NextResponse.json({ success: true });
    }

    // Verify the TOTP code
    const isValid = verifyTOTP(code, admin.totpSecret);

    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid verification code' }, { status: 401 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Gate verification error:', error);
    return NextResponse.json({ success: false, error: 'Verification failed' }, { status: 500 });
  }
}
