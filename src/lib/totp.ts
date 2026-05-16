import { TOTP, generateSecret, generateURI, verify as otplibVerify } from 'otplib';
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
export function verifyTOTP(token: string, secret: string): boolean {
  const totp = new TOTP({ secret });
  return totp.verify({ token, secret });
}
