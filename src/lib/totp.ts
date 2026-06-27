import { generateSecret, generateURI, verifySync } from 'otplib';
import QRCode from 'qrcode';

const APP_NAME = 'Portfolio Admin';

/**
 * Generate a new TOTP secret
 */
export function createSecret(): string {
  return generateSecret();
}

/**
 * Generate the otpauth:// URI for QR code scanning
 */
export function generateQRCodeURI(email: string, secret: string): string {
  return generateURI({
    secret,
    label: email,
    issuer: APP_NAME,
  });
}

/**
 * Generate a QR code as a base64 data URL
 */
export async function generateQRCodeDataURL(uri: string): Promise<string> {
  return QRCode.toDataURL(uri, {
    width: 256,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
}

/**
 * Verify a TOTP token against a secret
 */
export function verifyTOTP(token: string | number, secret: string): boolean {
  try {
    const tokenStr = String(token).trim().replace(/\s+/g, '');
    // @ts-ignore
    const result = verifySync({ token: tokenStr, secret, window: 2 });
    return !!result?.valid;
  } catch (error) {
    console.error('TOTP verification failed:', error);
    return false;
  }
}
