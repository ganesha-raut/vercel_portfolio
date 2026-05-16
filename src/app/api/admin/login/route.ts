import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { generateToken } from '@/lib/auth';

// In-memory rate limiting for login attempts
// Key: email, Value: { attempts: number, lockedUntil: number | null }
const loginAttempts = new Map<string, { attempts: number; lockedUntil: number | null }>();

// Clean up old entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of loginAttempts.entries()) {
    if (value.lockedUntil && value.lockedUntil < now) {
      loginAttempts.delete(key);
    }
  }
}, 10 * 60 * 1000);

const MAX_ATTEMPTS = 3;
const LOCK_DURATION = 60 * 60 * 1000; // 1 hour

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Check if account is locked
    const attemptData = loginAttempts.get(email);
    if (attemptData?.lockedUntil && attemptData.lockedUntil > Date.now()) {
      const remainingMinutes = Math.ceil((attemptData.lockedUntil - Date.now()) / 60000);
      return NextResponse.json({
        error: `Account temporarily locked due to too many failed attempts. Please try again in ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}.`,
        locked: true,
        remainingMinutes,
      }, { status: 429 });
    }

    // If lock has expired, reset
    if (attemptData?.lockedUntil && attemptData.lockedUntil <= Date.now()) {
      loginAttempts.delete(email);
    }

    const user = await db.user.findUnique({ where: { email } });

    if (!user || user.role !== 'admin') {
      // Increment failed attempts
      const current = loginAttempts.get(email) || { attempts: 0, lockedUntil: null };
      current.attempts += 1;

      if (current.attempts >= MAX_ATTEMPTS) {
        current.lockedUntil = Date.now() + LOCK_DURATION;
        loginAttempts.set(email, current);
        return NextResponse.json({
          error: `Account locked for 1 hour due to ${MAX_ATTEMPTS} failed login attempts.`,
          locked: true,
          remainingMinutes: 60,
        }, { status: 429 });
      }

      loginAttempts.set(email, current);
      const remaining = MAX_ATTEMPTS - current.attempts;
      return NextResponse.json({
        error: `Invalid credentials. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining before account lockout.`,
        attemptsRemaining: remaining,
      }, { status: 401 });
    }

    // Try bcrypt comparison first
    let passwordValid = false;
    let needsMigration = false;

    try {
      passwordValid = await bcrypt.compare(password, user.password);
    } catch {
      // Password is not hashed (plaintext), fall through to plaintext comparison
    }

    // Backward compatibility: if bcrypt compare fails, try plaintext match
    // and auto-migrate the password to bcrypt hash
    if (!passwordValid && user.password === password) {
      passwordValid = true;
      needsMigration = true;
    }

    if (!passwordValid) {
      // Increment failed attempts
      const current = loginAttempts.get(email) || { attempts: 0, lockedUntil: null };
      current.attempts += 1;

      if (current.attempts >= MAX_ATTEMPTS) {
        current.lockedUntil = Date.now() + LOCK_DURATION;
        loginAttempts.set(email, current);
        return NextResponse.json({
          error: `Account locked for 1 hour due to ${MAX_ATTEMPTS} failed login attempts.`,
          locked: true,
          remainingMinutes: 60,
        }, { status: 429 });
      }

      loginAttempts.set(email, current);
      const remaining = MAX_ATTEMPTS - current.attempts;
      return NextResponse.json({
        error: `Invalid credentials. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining before account lockout.`,
        attemptsRemaining: remaining,
      }, { status: 401 });
    }

    // Successful login - clear any failed attempts
    loginAttempts.delete(email);

    // Auto-migrate plaintext password to bcrypt hash
    if (needsMigration) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await db.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });
    }

    // Check if 2FA is enabled
    if (user.twoFactorEnabled) {
      // Generate a short-lived temporary token for 2FA verification
      const tempToken = await generateToken({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      return NextResponse.json({
        requires2FA: true,
        tempToken,
      });
    }

    // No 2FA - proceed with normal login
    // Generate JWT token
    const token = await generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Create response with token in body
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
    console.error('Login failed:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
