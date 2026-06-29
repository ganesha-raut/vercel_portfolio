import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) {
      return unauthorizedResponse();
    }

    if (!admin.userId) {
      return NextResponse.json({ error: 'Invalid token payload: missing userId' }, { status: 400 });
    }

    const user = await db.user.findUnique({
      where: { id: admin.userId },
      select: { id: true, email: true, name: true, twoFactorEnabled: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Failed to fetch admin account:', error);
    return NextResponse.json({ error: 'Failed to fetch account info' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const { action, currentPassword, newEmail, newPassword } = body;

    if (!action || !currentPassword) {
      return NextResponse.json(
        { error: 'Action and current password are required' },
        { status: 400 }
      );
    }

    // Find admin user
    const user = await db.user.findUnique({ where: { id: admin.userId } });
    if (!user) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
    }

    // Verify current password with bcrypt
    let passwordValid = false;
    let needsMigration = false;

    try {
      passwordValid = await bcrypt.compare(currentPassword, user.password);
    } catch {
      // Password is not hashed (plaintext), fall through to plaintext comparison
    }

    // Backward compatibility: plaintext fallback with auto-migration
    if (!passwordValid && user.password === currentPassword) {
      passwordValid = true;
      needsMigration = true;
    }

    if (!passwordValid) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 401 }
      );
    }

    // Auto-migrate plaintext password to bcrypt hash
    if (needsMigration) {
      const hashedPassword = await bcrypt.hash(currentPassword, 10);
      await db.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });
    }

    if (action === 'changeEmail') {
      if (!newEmail) {
        return NextResponse.json({ error: 'New email is required' }, { status: 400 });
      }

      // Check if email is already taken
      const existingUser = await db.user.findUnique({ where: { email: newEmail } });
      if (existingUser && existingUser.id !== user.id) {
        return NextResponse.json({ error: 'Email is already in use' }, { status: 409 });
      }

      await db.user.update({
        where: { id: user.id },
        data: { email: newEmail },
      });

      return NextResponse.json({ message: 'Email updated successfully', email: newEmail });
    }

    if (action === 'changePassword') {
      if (!newPassword) {
        return NextResponse.json({ error: 'New password is required' }, { status: 400 });
      }

      if (newPassword.length < 4) {
        return NextResponse.json({ error: 'Password must be at least 4 characters' }, { status: 400 });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await db.user.update({
        where: { id: user.id },
        data: { password: hashedPassword },
      });

      return NextResponse.json({ message: 'Password updated successfully' });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Account update error:', error);
    return NextResponse.json({ error: 'Failed to update account' }, { status: 500 });
  }
}
