import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import * as jose from 'jose';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

// Google Service Account Credentials
const clientEmail = process.env.GOOGLE_CLIENT_EMAIL || '';
const privateKey = process.env.GOOGLE_PRIVATE_KEY || '';

/**
 * Exchange Google Service Account credentials for an OAuth2 Access Token
 * Scope: https://www.googleapis.com/auth/indexing
 */
async function getGoogleAccessToken(): Promise<string> {
  if (!clientEmail || !privateKey) {
    throw new Error('Google Indexing API credentials not configured in environment variables');
  }

  // Format private key correctly (replace escaped newlines if any)
  const formattedKey = privateKey.replace(/\\n/g, '\n');

  try {
    // Import private key using RS256 algorithm
    const privateKeyObj = await jose.importPKCS8(formattedKey, 'RS256');

    // Create JWT
    const jwt = await new jose.SignJWT({
      scope: 'https://www.googleapis.com/auth/indexing',
    })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer(clientEmail)
      .setAudience('https://oauth2.googleapis.com/token')
      .setExpirationTime('1h')
      .setIssuedAt()
      .sign(privateKeyObj);

    // Exchange assertion for Google OAuth access token
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwt,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error_description || data.error || 'Failed to exchange token');
    }

    return data.access_token;
  } catch (err: any) {
    console.error('Google Auth exchange error:', err);
    throw new Error(`Google Auth exchange failed: ${err.message}`);
  }
}

/**
 * Send request to Google Indexing API to notify URL updates/deletions
 */
async function submitToGoogleIndexing(url: string, accessToken: string) {
  const response = await fetch('https://indexing.googleapis.com/v3/urlNotifications:publish', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      url: url,
      type: 'URL_UPDATED',
    }),
  });

  const data = await response.json();
  return {
    url,
    ok: response.ok,
    status: response.status,
    response: data,
  };
}

/**
 * POST /api/seo/google-index
 *
 * Body:
 *   { "urls": ["https://ganesharaut.in/project/xyz"] }  ← URLs to index
 *
 * Auth: Bearer token (admin)
 */
export async function POST(request: NextRequest) {
  try {
    // Auth Check
    const authHeader = request.headers.get('authorization') || '';
    const token = authHeader.replace('Bearer ', '');
    const payload = await verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const urls: string[] = Array.isArray(body?.urls) ? body.urls : [];

    if (urls.length === 0) {
      return NextResponse.json({ error: 'No URLs provided' }, { status: 400 });
    }

    // Maximum 20 URLs per batch to prevent rate limits
    const targetUrls = urls.slice(0, 20);

    // Get OAuth Token from Google
    const accessToken = await getGoogleAccessToken();

    // Call Google Indexing API in parallel for all URLs
    const results = await Promise.all(
      targetUrls.map((url) => submitToGoogleIndexing(url, accessToken))
    );

    return NextResponse.json({
      success: true,
      google_indexing_api: 'executed',
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Google Indexing API Error:', error);
    return NextResponse.json(
      { error: 'Google Indexing API call failed', details: error?.message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/seo/google-index
 * Returns configuration status of Google Indexing API (without leaking keys)
 */
export async function GET() {
  return NextResponse.json({
    google_indexing_api_enabled: !!(clientEmail && privateKey),
    client_email: clientEmail || null,
    has_private_key: !!privateKey,
    note: {
      scope_required: 'https://www.googleapis.com/auth/indexing',
      setup_step_1: 'Go to Google Cloud, create a Service Account, download private key JSON.',
      setup_step_2: 'Set GOOGLE_CLIENT_EMAIL and GOOGLE_PRIVATE_KEY env variables in Vercel.',
      setup_step_3: 'Copy client_email and add it as an OWNER in Google Search Console Settings > Users.',
    },
  });
}
