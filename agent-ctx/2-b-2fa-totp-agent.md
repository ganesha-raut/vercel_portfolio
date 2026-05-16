# Task 2-b: Add 2FA/TOTP Authentication

## Task ID: 2-b
## Agent: 2fa-totp-agent

### Work Log:

1. **Installed dependencies**: `otplib` (TOTP generation/verification), `qrcode` (QR code generation), `@types/qrcode` (TypeScript types)

2. **Updated Prisma Schema**: Added `totpSecret String @default("")` and `twoFactorEnabled Boolean @default(false)` to the User model. Ran `bun run db:push` to apply.

3. **Created TOTP utility** (`/src/lib/totp.ts`):
   - `createSecret()`: Generates a new TOTP secret using otplib's `generateSecret`
   - `generateQRCodeURI(email, secret)`: Creates the otpauth:// URI using `TOTP.generateURI`
   - `generateQRCodeDataURL(uri)`: Generates QR code as base64 data URL
   - `verifyTOTP(token, secret)`: Verifies a TOTP token with window=1 for clock drift tolerance

4. **Created API Endpoints**:
   - `/api/admin/2fa/setup/route.ts` (POST): Requires auth, generates secret, stores in DB, returns QR code + secret
   - `/api/admin/2fa/enable/route.ts` (POST): Requires auth, verifies TOTP token against stored secret, enables 2FA
   - `/api/admin/2fa/disable/route.ts` (POST): Requires auth + password confirmation, disables 2FA and clears secret
   - `/api/admin/2fa/verify/route.ts` (POST): Verifies tempToken + TOTP code, returns full JWT on success

5. **Updated Login Route** (`/api/admin/login/route.ts`):
   - After successful password verification, checks `twoFactorEnabled`
   - If 2FA enabled: returns `{ requires2FA: true, tempToken }` instead of full JWT
   - If 2FA not enabled: returns full JWT as before

6. **Updated Account API** (`/api/admin/account/route.ts`):
   - GET now includes `twoFactorEnabled` in the response

7. **Updated AdminDashboard Component**:
   - Added 2FA login state variables: `requires2FA`, `tempToken`, `totpCode`, `verifying2FA`
   - Updated `handleLogin` to detect `requires2FA` response and switch to 2FA verification screen
   - Added `handle2FAVerify` function that calls `/api/admin/2fa/verify`
   - Login screen now conditionally shows either email/password form or 2FA verification form
   - 2FA verification form has: large centered 6-digit code input, "Verify Code" button, "Back to Login" button
   - Added icons: `Smartphone`, `ShieldCheck`, `QrCode` to lucide-react imports

8. **Updated AccountSettingsPanel**:
   - Updated `accountInfo` type to include `twoFactorEnabled`
   - Added 2FA state variables: `twoFASetup`, `setupLoading`, `enableCode`, `enableLoading`, `disablePassword`, `disableLoading`, `showDisableDialog`
   - Added handlers: `handle2FASetup`, `handle2FAEnable`, `handle2FADisable`
   - Added "Two-Factor Authentication" card in Account tab with three states:
     - **2FA disabled**: Shows description + "Enable 2FA" button
     - **Setup in progress**: Shows QR code image, manual entry key, 6-digit verification input + Enable/Cancel buttons
     - **2FA enabled**: Shows green "2FA is enabled" badge + "Disable 2FA" button with password confirmation dialog

9. **Fixed otplib import issue**: otplib v13 exports `TOTP` class and `generateSecret` from the main module (not `authenticator`). Updated all imports accordingly.

10. **Lint**: Passes clean (0 errors, 0 warnings)
11. **Dev server**: Running and stable, main page loads correctly

### Files Created:
- `/src/lib/totp.ts`
- `/src/app/api/admin/2fa/setup/route.ts`
- `/src/app/api/admin/2fa/enable/route.ts`
- `/src/app/api/admin/2fa/disable/route.ts`
- `/src/app/api/admin/2fa/verify/route.ts`

### Files Modified:
- `/prisma/schema.prisma` - Added totpSecret and twoFactorEnabled to User model
- `/src/app/api/admin/login/route.ts` - Added 2FA check after password verification
- `/src/app/api/admin/account/route.ts` - Added twoFactorEnabled to GET response
- `/src/components/portfolio/AdminDashboard.tsx` - Added 2FA login screen, 2FA verification, and Account tab 2FA settings

### Summary:
Two-Factor Authentication using TOTP is fully implemented. The flow:
1. Admin enables 2FA in Account settings → scans QR code with authenticator app → enters 6-digit code to verify
2. On login: email+password → if 2FA enabled → show verification code screen → enter code from authenticator → login
3. Admin can disable 2FA with password confirmation
