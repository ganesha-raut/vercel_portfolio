import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifyToken, generateToken } from '@/lib/auth';
import { verifyTOTP } from '@/lib/totp';

// In-memory rate limiting for 2FA attempts
const totpAttempts = new Map<string, { attempts: number; lockedUntil: number | null }>();

const MAX_2FA_ATTEMPTS = 3;
const LOCK_DURATION = 60 * 60 * 1000; // 1 hour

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
    const user = await db.user.findUnique({ where: { id: payload.userId } });
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Invalid user' }, { status: 401 });
    }

    if (!user.twoFactorEnabled || !user.totpSecret) {
      return NextResponse.json({ error: '2FA is not enabled for this account' }, { status: 400 });
    }

    // Check if 2FA attempts are locked
    const attemptKey = `2fa_${user.id}`;
    const attemptData = totpAttempts.get(attemptKey);
    if (attemptData?.lockedUntil && attemptData.lockedUntil > Date.now()) {
      const remainingMinutes = Math.ceil((attemptData.lockedUntil - Date.now()) / 60000);
      return NextResponse.json({
        error: `2FA verification locked for ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''} due to too many failed attempts.`,
        locked: true,
        remainingMinutes,
      }, { status: 429 });
    }

    // If lock has expired, reset
    if (attemptData?.lockedUntil && attemptData.lockedUntil <= Date.now()) {
      totpAttempts.delete(attemptKey);
    }

    // Verify the TOTP code
    const isValid = verifyTOTP(totpCode, user.totpSecret);
    if (!isValid) {
      const current = totpAttempts.get(attemptKey) || { attempts: 0, lockedUntil: null };
      current.attempts += 1;

      if (current.attempts >= MAX_2FA_ATTEMPTS) {
        current.lockedUntil = Date.now() + LOCK_DURATION;
        totpAttempts.set(attemptKey, current);
        return NextResponse.json({
          error: `2FA verification locked for 1 hour due to ${MAX_2FA_ATTEMPTS} failed attempts.`,
          locked: true,
          remainingMinutes: 60,
        }, { status: 429 });
      }

      totpAttempts.set(attemptKey, current);
      const remaining = MAX_2FA_ATTEMPTS - current.attempts;
      return NextResponse.json({
        error: `Invalid verification code. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`,
        attemptsRemaining: remaining,
      }, { status: 401 });
    }

    // Successful 2FA - clear attempts
    totpAttempts.delete(attemptKey);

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
