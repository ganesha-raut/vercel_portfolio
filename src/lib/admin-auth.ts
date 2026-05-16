import { NextRequest } from 'next/server';
import { verifyToken } from './auth';

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  role: string;
}

/**
 * Verifies the admin session from the request cookie.
 * Returns the authenticated admin data or null if not authenticated.
 */
export async function getAuthenticatedAdmin(request: Request | NextRequest): Promise<AuthenticatedAdmin | null> {
  try {
    // Try to get token from cookie first
    const cookieHeader = request.headers.get('cookie') || '';
    const cookieMatch = cookieHeader.match(/admin_session=([^;]+)/);
    const cookieToken = cookieMatch ? decodeURIComponent(cookieMatch[1]) : null;

    // Also try Authorization header as fallback
    const authHeader = request.headers.get('authorization');
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    const token = cookieToken || bearerToken;

    if (!token) {
      return null;
    }

    const payload = await verifyToken(token);

    if (!payload || payload.role !== 'admin') {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Creates a 401 Unauthorized response
 */
export function unauthorizedResponse(message = 'Authentication required') {
  return new Response(JSON.stringify({ error: message }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}
