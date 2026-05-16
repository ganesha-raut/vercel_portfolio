import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);

    if (!admin) {
      return unauthorizedResponse('Session expired or invalid');
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        email: admin.email,
        role: admin.role,
        userId: admin.userId,
      },
    });
  } catch (error) {
    console.error('Verify session failed:', error);
    return NextResponse.json({ error: 'Session verification failed' }, { status: 500 });
  }
}
