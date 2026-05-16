import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { generateToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { email } });

    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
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
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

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
