import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, generateToken } from '@/lib/auth';
import { verifyTOTP } from '@/lib/totp';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tempToken, totpCode } = body;

    if (!tempToken || !totpCode) {
      return NextResponse.json({ error: 'Temporary token and TOTP code are required' }, { status: 400 });
    }

    // Verify the temp token
    const payload = await verifyToken(tempToken);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid or expired temporary token' }, { status: 401 });
    }

    // Check if this is a pending 2FA token
    // We verify the token is valid and the user has 2FA enabled
    const user = await db.user.findUnique({ where: { id: payload.userId } });
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Invalid user' }, { status: 401 });
    }

    if (!user.twoFactorEnabled || !user.totpSecret) {
      return NextResponse.json({ error: '2FA is not enabled for this account' }, { status: 400 });
    }

    // Verify the TOTP code
    const isValid = verifyTOTP(totpCode, user.totpSecret);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid verification code' }, { status: 401 });
    }

    // Generate the full JWT token
    const token = await generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Create response with token
    const response = NextResponse.json({
      success: true,
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    });

    // Set httpOnly cookie with JWT
    response.cookies.set('admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
    });

    return response;
  } catch (error) {
    console.error('2FA verify failed:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
