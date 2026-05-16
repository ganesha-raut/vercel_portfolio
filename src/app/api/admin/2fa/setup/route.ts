import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { createSecret, generateQRCodeURI, generateQRCodeDataURL } from '@/lib/totp';

export async function POST(request: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) {
      return unauthorizedResponse();
    }

    // Generate a new TOTP secret
    const secret = createSecret();

    // Store the secret in the user record (but don't enable 2FA yet)
    await db.user.update({
      where: { id: admin.userId },
      data: { totpSecret: secret },
    });

    // Generate QR code URI and data URL
    const uri = generateQRCodeURI(admin.email, secret);
    const qrCode = await generateQRCodeDataURL(uri);

    return NextResponse.json({ secret, qrCode });
  } catch (error) {
    console.error('2FA setup failed:', error);
    return NextResponse.json({ error: 'Failed to setup 2FA' }, { status: 500 });
  }
}
