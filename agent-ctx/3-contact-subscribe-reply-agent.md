# Task 3 - Contact form email confirmation, subscribe feature, and admin reply to messages

## Work Summary

### 1. Email Utility (`/src/lib/email.ts`)
- SMTP email sender using Node.js `net` module (no nodemailer dependency)
- Reads SMTP config from SiteConfig database (smtp_host, smtp_port, smtp_user, smtp_pass)
- Silently skips if SMTP not configured
- Three HTML email templates: confirmation, welcome (subscribe), reply

### 2. Prisma Schema Changes
- Added `reply` (String, default "") and `repliedAt` (DateTime?, optional) to ContactMessage
- Added new `Subscriber` model (id, email @unique, createdAt)

### 3. Contact Form Confirmation (`/api/contact/route.ts`)
- Sends auto-reply HTML email after message creation (non-blocking)

### 4. Subscribe Feature
- API: `/api/subscribe/route.ts` - POST (subscribe) and GET (list subscribers)
- UI: `ContactSection.tsx` - Subscribe section with email input, success state, loading spinner

### 5. Admin Reply Feature
- API: `/api/contact-messages/reply/route.ts` - POST sends reply, marks message as read
- UI: `AdminDashboard.tsx` - Reply button, Reply dialog with textarea, "Replied" badge

## Files Modified
- `prisma/schema.prisma` - Added Subscriber model, ContactMessage reply fields
- `src/lib/email.ts` - NEW: Email utility with SMTP sender and HTML templates
- `src/app/api/contact/route.ts` - Added confirmation email
- `src/app/api/subscribe/route.ts` - NEW: Subscribe API
- `src/app/api/contact-messages/reply/route.ts` - NEW: Reply API
- `src/components/portfolio/ContactSection.tsx` - Added subscribe section
- `src/components/portfolio/AdminDashboard.tsx` - Added reply functionality
- `src/lib/db.ts` - Restored original (no changes kept)

## API Endpoints Verified
- POST /api/contact → 201 (sends confirmation email)
- POST /api/subscribe → 201 (sends welcome email)
- GET /api/subscribe → 200 (lists subscribers)
- POST /api/contact-messages/reply → 200 (sends reply email, marks as read)
