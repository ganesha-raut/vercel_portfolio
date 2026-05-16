import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json({ error: 'Password confirmation is required' }, { status: 400 });
    }

    // Get user
    const user = await db.user.findUnique({ where: { id: admin.userId } });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify password with bcrypt
    let passwordValid = false;
    try {
      passwordValid = await bcrypt.compare(password, user.password);
    } catch {
      // Password is not hashed
    }

    // Backward compatibility: plaintext fallback
    if (!passwordValid && user.password === password) {
      passwordValid = true;
    }

    if (!passwordValid) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    // Disable 2FA and clear TOTP secret
    await db.user.update({
      where: { id: user.id },
      data: { twoFactorEnabled: false, totpSecret: '' },
    });

    return NextResponse.json({ disabled: true });
  } catch (error) {
    console.error('2FA disable failed:', error);
    return NextResponse.json({ error: 'Failed to disable 2FA' }, { status: 500 });
  }
}
