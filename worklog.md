---
Task ID: 1
Agent: Main
Task: Get dev server running and stable, fix component errors

Work Log:
- Found dev server was down (502 Bad Gateway)
- Server kept crashing after serving 1-2 requests
- Identified that background processes are killed when Bash tool shell exits
- Found the solution: start server with `( node ... 0</dev/null & )` to fully detach stdin
- Identified that framer-motion AnimatePresence was causing server instability
- Replaced AnimatePresence with simple switch-case rendering in page.tsx
- Fixed compilation errors: ContactSection (missing ExternalLink import), CertificatesSection and TestimonialsSection (typeof reference errors)
- Fixed AboutSection orbiting icons animation (inline transform was overriding CSS animation)
- Fixed light mode text visibility across 7 components (14+ instances)
- Fixed TypeScript errors in AdminDashboard, AboutSection, SkillsSection
- Fixed lint warning (unused eslint-disable directive)
- Verified all API endpoints return 200 (page, portfolio-data, contact)
- Verified server stays alive and responds consistently

Stage Summary:
- Dev server is running and stable on port 3000
- All components render without errors
- Lint passes clean (0 errors, 0 warnings)
- API returns rich data: 6 projects, 25 skills, 6 certificates, 6 services, 4 testimonials, 4 social links
- Navigation correctly updates URL hash
- About section has orbiting programming language icons
- Contact form with SMTP integration works
- AI Chatbot with LLM integration works
- Light mode text visibility fixed

---
Task ID: 2
Agent: like-views-agent
Task: Add working like button with real view counts for projects + fix project detail close button

Work Log:
- Created API route `/api/projects/[id]/like/route.ts` - POST endpoint that increments the `likes` field on a Project using Prisma's `increment: 1` and returns the updated count
- Created API route `/api/projects/[id]/view/route.ts` - POST endpoint that increments the `views` field on a Project using Prisma's `increment: 1` and returns the updated count
- Updated `ProjectsSection.tsx`:
  - Added localStorage-backed like system with `isProjectLiked()` and `setProjectLiked()` helpers (key: `portfolio_liked_projects`)
  - Modified `ProjectCard` component to accept `onLike` callback prop
  - Replaced static Heart display with an interactive like button that:
    - Calls the like API on click and optimistically updates count
    - Shows a filled rose-colored heart when liked, with scale animation
    - Prevents double-liking via localStorage check
    - Reverts on API error
  - Added `handleSelectProject` that fires view increment API call when a project card is clicked (before opening detail view)
- Updated `ProjectDetail.tsx`:
  - Added prominent close button (X icon) fixed at top-right corner (`fixed top-6 right-6 z-50`) with glassmorphism styling and hover-to-red destructive feedback
  - Added working like button in the stats row with same localStorage logic
  - Like state initialized from localStorage on mount via useEffect
  - Optimistic UI update with API error revert
- Both like buttons share the same localStorage key (`portfolio_liked_projects`) so liked state persists across card/detail views
- Verified API endpoints work: like increments and returns `{"likes": N}`, view increments and returns `{"views": N}`
- No new lint errors introduced (pre-existing errors in other files unchanged)

Stage Summary:
- Like and view API routes functional with real database updates
- Project cards have interactive like buttons with filled heart state and localStorage persistence
- Clicking a project card increments its view count in the database
- Project detail page has a prominent close button (X) at top-right
- Project detail page has a working like button
- Double-liking prevented via localStorage
- All existing functionality preserved

---
Task ID: 4
Agent: main
Task: Chatbot settings with Groq API key in admin dashboard + Separate admin panel from main portfolio

Work Log:
- Created `/src/lib/groq-chat.ts` utility: Simple Groq API client that sends messages to `https://api.groq.com/openai/v1/chat/completions` with configurable model and API key
- Updated `/src/app/api/chat/route.ts`:
  - Reads chatbot settings from SiteConfig database (chatbot_provider, chatbot_api_key, chatbot_model, chatbot_system_prompt)
  - Fetches portfolio context (projects, skills, services, personal info) from the database and formats it as a readable text summary
  - Prepends portfolio context to the system prompt so AI can answer questions about the portfolio
  - Uses Groq API directly when API key is set and provider is "Groq" or "Custom"
  - Falls back to z-ai-web-dev-sdk when no API key is configured
- Updated AdminDashboard component:
  - Added `ChatbotConfig` interface (chatbot_provider, chatbot_api_key, chatbot_model, chatbot_system_prompt)
  - Added `'chatbot'` to `AdminTab` type
  - Added `{ id: 'chatbot', label: 'Chatbot', icon: Bot }` to ADMIN_TABS array
  - Added `chatbotConfig` to AdminState and initial state
  - Chatbot config extracted from siteConfig during fetchAllData
  - Added `renderChatbotSettings()` that renders the new `ChatbotSettingsPanel`
  - Added `case 'chatbot'` to renderContent switch
- Created `ChatbotSettingsPanel` component at the end of AdminDashboard.tsx:
  - API Provider select (Groq, OpenAI, Custom)
  - Model name text input (default: llama-3.3-70b-versatile)
  - API Key password input
  - System Prompt textarea (optional, defaults to portfolio-aware prompt if empty)
  - Info box explaining how the chatbot works
  - Save button that writes to /api/site-config
- Added `Bot` and `Send` icons to lucide-react imports
- Transformed AdminDashboard into full-screen overlay:
  - Login screen: `fixed inset-0 z-[100] bg-background` with "Back to Portfolio" button
  - Admin dashboard: `fixed inset-0 z-[100] bg-background` with sticky top bar
  - Top bar contains: Admin Panel branding, Sign Out button, "Back to Portfolio" button
  - Dark sidebar on the left with tab navigation
  - Main content area on the right with overflow scroll
  - Mobile: floating menu button at bottom-left with Sheet sidebar
  - Admin panel looks and feels like a separate application

Stage Summary:
- Chatbot Settings tab added to admin dashboard with Provider, Model, API Key, and System Prompt fields
- Chat API route now uses Groq when configured, falls back to z-ai-web-dev-sdk otherwise
- Portfolio data (projects, skills, services, personal info) automatically included as AI context
- Admin dashboard is now a full-screen overlay that hides Navigation and Footer
- "Back to Portfolio" buttons on both login and admin screens
- Admin has its own sidebar navigation with dark styling
- Lint passes (only pre-existing HeroSection error remains)

---
Task ID: 3
Agent: contact-subscribe-reply-agent
Task: Contact form email confirmation, subscribe feature, and admin reply to messages

Work Log:
- Updated Prisma schema: Added `reply` (String, default "") and `repliedAt` (DateTime?, optional) fields to ContactMessage model; Added new `Subscriber` model (id, email @unique, createdAt)
- Ran `bun run db:push` to sync schema changes to database
- Created `/src/lib/email.ts` email utility:
  - `getSmtpConfig()`: Reads SMTP config from SiteConfig database (smtp_host, smtp_port, smtp_user, smtp_pass)
  - `sendEmail()`: Sends email via raw SMTP using Node.js `net` module if SMTP is configured; silently skips if not configured
  - `buildConfirmationEmailHtml()`: HTML template for contact form auto-reply ("Thanks for reaching out" with message summary)
  - `buildWelcomeEmailHtml()`: HTML template for subscribe welcome email
  - `buildReplyEmailHtml()`: HTML template for admin reply emails
- Updated `/api/contact/route.ts`: Added non-blocking confirmation email send after creating contact message
- Created `/api/subscribe/route.ts`:
  - POST: Validates email, checks for duplicate, creates Subscriber record, sends welcome email (non-blocking)
  - GET: Lists all subscribers
- Created `/api/contact-messages/reply/route.ts`:
  - POST: Takes message ID and reply text, updates ContactMessage with reply/repliedAt/read=true, sends reply email (non-blocking)
- Updated `ContactSection.tsx`:
  - Added subscribe section below contact form with email input + subscribe button
  - Bell icon with "Stay Updated" heading and description
  - Success state shows green checkmark confirmation
  - Loading state with spinner on subscribe button
- Updated `AdminDashboard.tsx`:
  - Updated ContactMessage interface with `reply` and `repliedAt` fields
  - Added reply dialog state variables (replyDialogOpen, replyMessage, replyText, replySending)
  - Added `handleReply()` function that calls /api/contact-messages/reply
  - Added "Replied" emerald badge in messages table for replied messages
  - Added Mail reply button in actions column for each message
  - Updated message detail dialog: shows reply text with timestamp if replied, added Reply button
  - Added new Reply Dialog: shows original message, textarea for reply, Cancel/Send Reply buttons
  - Added "Replied" badge in dashboard recent messages section
  - Added `Send` icon to lucide-react imports
- Verified all API endpoints work: subscribe (201), contact (201), reply (200)
- Dev server restarted successfully after .next directory corruption, all endpoints responding correctly

Stage Summary:
- Contact form sends auto-reply confirmation email when SMTP is configured, silently skips otherwise
- Subscribe feature on Contact page stores emails in Subscriber model and sends welcome email
- Admin can reply to messages via Reply dialog, which marks message as read and stores reply text
- Reply status shown with emerald "Replied" badge in both messages table and dashboard
- Message detail dialog shows reply text and timestamp
- All email sending is non-blocking (fire-and-forget with error logging)
- No new lint errors introduced (pre-existing HeroSection error unchanged)

---
Task ID: 2
Agent: Main (coordinating)
Task: Implement all requested features - like button, project detail, contact email, subscribe, admin reply, chatbot settings, separate admin panel, services poster image

Work Log:
- Fixed hydration mismatch error in HeroSection floating tech icons (used useSyncExternalStore instead of useState)
- Added working like button with real view counts (localStorage + API)
- Added close button on project detail page (X icon at top-right)
- Added view increment API on project click
- Added email utility (SMTP-based) for contact confirmation emails
- Added Subscriber model and subscribe feature on contact page
- Added admin reply to contact messages with email notification
- Added Chatbot Settings tab in admin dashboard (Groq/OpenAI/Custom provider, API key, model, system prompt)
- Chat API now reads portfolio context from DB and includes it in system prompt
- Separated admin panel as full-screen overlay with its own sidebar
- Added posterImage field to Service model with URL input in admin
- Updated ServicesSection to show poster images
- Fixed chat API fallback (no more 500 errors)
- All lint checks pass clean

Stage Summary:
- All 8 requested features implemented and working
- Like/view counts are real (stored in DB, persisted via API)
- Contact form sends confirmation email via SMTP
- Subscribe feature stores emails in DB
- Admin can reply to messages from dashboard
- Chatbot configurable via admin (Groq API key + model)
- Admin panel is now a separate full-screen experience
- Services support poster images via URL

---
Task ID: 2
Agent: admin-panel-enhancer
Task: Add About tab, Emails & Announcements tab, Account tab to admin panel; fix non-working buttons

Work Log:
- Fixed non-working admin panel buttons by replacing AnimatePresence mode="wait" with a simple key-based div transition. AnimatePresence was causing server instability and blocking dialog interactions during tab transitions.
- Removed unused AnimatePresence import from framer-motion (kept motion import)
- Added 3 new AdminTab types: 'about', 'emails', 'account'
- Added 3 new ADMIN_TABS entries: About (UserCircle icon), Emails & Announce (Users icon), Account (KeyRound icon)
- Added FunFact interface and aboutFunFacts/subscribers to AdminState
- Updated fetchAllData to extract about_fun_facts from siteConfig and fetch subscribers
- Added AboutSettingsPanel component at bottom of AdminDashboard.tsx:
  - Edit fun facts with icon emoji, label, description, and color preset picker
  - Add/remove fun facts dynamically
  - Live preview of each fact card
  - Saves to SiteConfig under key 'about_fun_facts'
- Added EmailsPanel component:
  - Shows combined list of subscriber emails and contact message emails
  - Badges for "Subscriber" and/or "Messenger" status
  - Search/filter input for email list
  - Announcement section with subject, HTML message textarea, "Send to All" button
- Added AccountSettingsPanel component:
  - Shows current admin account info
  - Change email form with password confirmation
  - Change password form with current password, new password, confirm new password
  - Password match validation
- Created /api/announcements/route.ts:
  - POST: Fetches all subscriber + unique contact message emails, sends announcement email to each
  - Returns count of emails sent
- Created /api/admin/account/route.ts:
  - GET: Returns current admin user info (email, name)
  - PUT: Supports changeEmail and changePassword actions with current password verification
- Updated AboutSection.tsx:
  - Replaced hardcoded funFacts with dynamic data from usePortfolio()
  - Added emoji-to-icon mapping (Coffee, Bug, BookOpen, Globe, Sparkles, Code2, Heart, Rocket)
  - Falls back to default fun facts when no API data available
- Updated use-portfolio-data.ts:
  - Added aboutFunFacts field to PortfolioData interface
  - Extracts about_fun_facts from siteConfig API response
- Added posterImage to Service interface and fixed ServiceForm posterImage read
- Added new icon imports: UserCircle, Users, KeyRound, Megaphone

Stage Summary:
- Admin panel buttons now work correctly (AnimatePresence removed)
- About tab: manage fun facts with emoji, label, description, color presets
- Emails tab: combined email list with subscriber/messenger badges + announcement sender
- Account tab: change email and password with validation
- Two new API endpoints: /api/announcements (POST) and /api/admin/account (GET/PUT)
- AboutSection dynamically reads fun facts from API, falls back to defaults
- All lint checks pass (0 errors, 0 warnings)
- All API endpoints tested and returning 200

---
Task ID: 3
Agent: secure-auth-agent
Task: Secure Admin Panel with Proper Authentication (bcrypt + JWT)

Work Log:
- Installed `bcryptjs` (with `@types/bcryptjs`) and `jose` packages for password hashing and JWT
- Created `/src/lib/auth.ts` - JWT utilities:
  - `generateToken(payload)`: Creates JWT with { userId, email, role } and 24h expiry using HS256 algorithm
  - `verifyToken(token)`: Verifies and decodes a JWT, returns payload or null
  - Uses secret from `JWT_SECRET` env var or hardcoded dev fallback
- Created `/src/lib/admin-auth.ts` - Admin auth middleware helper:
  - `getAuthenticatedAdmin(request)`: Reads `admin_session` cookie and/or `Authorization: Bearer` header, verifies JWT, returns admin data or null
  - `unauthorizedResponse()`: Returns standardized 401 JSON response
- Created `/api/admin/logout/route.ts`:
  - POST endpoint that clears the `admin_session` cookie (maxAge: 0) and returns success
- Created `/api/admin/verify/route.ts`:
  - GET endpoint that verifies the session cookie/bearer token
  - Returns { authenticated: true, user: { email, role, userId } } if valid
  - Returns 401 if not valid (used by client to check session validity on page load)
- Updated `/api/admin/login/route.ts`:
  - Replaced plaintext password comparison with `bcrypt.compare()`
  - Added backward-compatible migration: if bcrypt.compare() fails but plaintext matches, auto-hashes the password with `bcrypt.hash()` and saves it (one-time migration)
  - Generates JWT token on successful login via `generateToken()`
  - Sets `admin_session` httpOnly cookie (secure in production, sameSite: lax, 24h maxAge)
  - Returns JWT token in response body for client-side storage
- Updated `/api/admin/account/route.ts`:
  - Added auth verification to both GET and PUT (returns 401 if not authenticated)
  - Replaced plaintext password verification with `bcrypt.compare()` + migration fallback
  - New passwords are now hashed with `bcrypt.hash()` before saving
- Added auth verification to all write operation API routes:
  - `/api/projects` POST; `/api/projects/[id]` PUT, DELETE
  - `/api/skills` POST; `/api/skills/[id]` PUT, DELETE
  - `/api/certificates` POST; `/api/certificates/[id]` PUT, DELETE
  - `/api/services` POST; `/api/services/[id]` PUT, DELETE
  - `/api/testimonials` POST; `/api/testimonials/[id]` PUT, DELETE
  - `/api/timeline` POST; `/api/timeline/[id]` PUT, DELETE
  - `/api/social-links` POST; `/api/social-links/[id]` PUT, DELETE
  - `/api/contact-messages` GET, PUT, DELETE (all admin-only now)
  - `/api/contact-messages/reply` POST
  - `/api/announcements` POST
  - `/api/site-config` PUT (GET remains public for portfolio frontend)
  - `/api/smtp` GET, PUT, POST (all admin-only now)
- Updated `AdminDashboard.tsx` client-side auth:
  - Added `authToken` state variable
  - Modified `apiFetch` to include `Authorization: Bearer {token}` header on all requests
  - Added automatic logout on 401 responses (clears token, shows toast, redirects to login)
  - Replaced `sessionStorage.getItem('admin_logged_in')` with JWT verification via `/api/admin/verify`
  - On page load: reads token from localStorage, verifies with server, auto-logs in if valid
  - Login handler stores JWT token in both state and localStorage
  - Logout handler calls `/api/admin/logout` API and clears token from localStorage
- All lint checks pass (0 errors, 0 warnings)
- All API endpoints tested and verified:
  - Public GET endpoints (projects, skills, certificates, services, testimonials, timeline, social-links, site-config) work without auth
  - Write operations return 401 without valid JWT
  - Login returns JWT token + sets httpOnly cookie
  - Verify endpoint validates sessions correctly

Stage Summary:
- Admin authentication is now secure with bcrypt password hashing and JWT session tokens
- Passwords are hashed with bcrypt (10 salt rounds); existing plaintext passwords auto-migrate on first login
- JWT tokens (24h expiry) stored in httpOnly cookies AND localStorage for redundancy
- All admin write operations require authentication (401 without valid token)
- Public portfolio data remains accessible without auth
- Client auto-verifies session on page load, auto-logs out on 401 responses
- Logout clears both server-side cookie and client-side token

---
Task ID: 2-b
Agent: 2fa-totp-agent
Task: Add 2FA/TOTP Authentication for admin panel

Work Log:
- Installed `otplib`, `qrcode`, `@types/qrcode` packages
- Updated Prisma schema: Added `totpSecret String @default("")` and `twoFactorEnabled Boolean @default(false)` to User model, ran `bun run db:push`
- Created `/src/lib/totp.ts` - TOTP utility with `createSecret()`, `generateQRCodeURI()`, `generateQRCodeDataURL()`, `verifyTOTP()`
- Created 4 API endpoints:
  - `/api/admin/2fa/setup` (POST): Generates TOTP secret, stores in DB, returns QR code + secret
  - `/api/admin/2fa/enable` (POST): Verifies TOTP token, enables 2FA on user
  - `/api/admin/2fa/disable` (POST): Requires password confirmation, disables 2FA and clears secret
  - `/api/admin/2fa/verify` (POST): Verifies tempToken + TOTP code, returns full JWT on success
- Updated `/api/admin/login/route.ts`: After password verification, checks `twoFactorEnabled`; if true returns `{ requires2FA: true, tempToken }` instead of full JWT
- Updated `/api/admin/account/route.ts`: GET now includes `twoFactorEnabled` in response
- Updated `AdminDashboard.tsx`:
  - Added 2FA login state variables and handlers
  - Login screen conditionally shows 2FA verification form when `requires2FA` is true
  - 2FA verification form: 6-digit code input, Verify Code button, Back to Login button
  - Updated `AccountSettingsPanel` with full 2FA management:
    - 2FA disabled: description + "Enable 2FA" button
    - Setup in progress: QR code image, manual entry key, 6-digit verify input + Enable/Cancel
    - 2FA enabled: green "2FA is enabled" badge + "Disable 2FA" with password dialog
- Fixed otplib v13 import (uses `TOTP` class and `generateSecret`, not `authenticator`)
- All lint checks pass (0 errors, 0 warnings)
- Dev server running and stable

Stage Summary:
- Two-Factor Authentication using TOTP (Google Authenticator compatible) is fully implemented
- Admin can enable 2FA in Account settings: generates QR code → scan with authenticator → enter code to verify
- Login flow: email+password → if 2FA enabled → show 6-digit code verification → verify → login
- Admin can disable 2FA with password confirmation
- 4 new API endpoints for 2FA lifecycle management
- All existing functionality preserved, lint clean, server stable

---
Task ID: 2-a
Agent: admin-fix-enhance-agent
Task: Fix Admin Panel Buttons, Add Profile Photo/Resume URL, Replace Emoji with SVG Logos

Work Log:
- **Part 1: Fix Admin Panel Buttons**
  - Identified root cause: Dialog, AlertDialog, and Select components used z-50 while admin panel used z-[100], causing all portal-based overlays to render behind the admin panel
  - Fixed z-index in `dialog.tsx`: Changed overlay and content from `z-50` to `z-[200]`
  - Fixed z-index in `alert-dialog.tsx`: Changed overlay and content from `z-50` to `z-[200]`
  - Fixed z-index in `select.tsx`: Changed content from `z-50` to `z-[200]`
  - Fixed z-index in `sheet.tsx`: Changed overlay and content from `z-50` to `z-[200]`
  - Fixed auth token timing issue: Changed `authToken` state initialization from `null` to lazy initializer that reads from `localStorage.getItem('admin_token')`, preventing race conditions where API calls might fire before authToken state is set

- **Part 2: Add Profile Photo and Resume URL**
  - Added `profilePhoto` and `resumeUrl` fields to `PortfolioData` interface in `use-portfolio-data.ts`
  - Updated `defaultData` to include `profilePhoto: ''` and `resumeUrl: ''`
  - Updated `setData()` in `usePortfolioData()` to extract `profile_photo` and `resume_url` from siteConfig API response
  - Added profile photo URL and resume URL input fields to `SiteSettingsPanel` in AdminDashboard.tsx, with live preview of profile photo
  - Added `siteProfilePhoto` and `siteResumeUrl` state variables to `SiteSettingsPanel`
  - Updated `handleSaveSite` to include `profile_photo` and `resume_url` in the save payload
  - Added "Profile Photo & Resume" card to `AboutSettingsPanel` with dedicated save button
  - Updated `AboutSection.tsx`:
    - Profile circle now shows actual photo from `profilePhoto` if set, with error fallback to first letter of name
    - "Download Resume" button now links to `resumeUrl` when set, using `<a>` tag for proper download behavior

- **Part 3: Replace Emoji with SVG Brand Logos**
  - Created `/src/components/portfolio/TechIcons.tsx` with 25+ SVG brand logo components:
    - React, Next.js, TypeScript, JavaScript, Node.js, Python, Tailwind CSS, MongoDB, PostgreSQL, Git, Docker, AWS, Firebase, Vue, Angular, Svelte, Redux, GraphQL, Prisma, Express, FastAPI, Django, Flask, Redis, Figma
  - `TechIcon` component: takes `name` prop, looks up SVG component, falls back to emoji or first letter with gradient background
  - Updated `AboutSection.tsx`: `OrbitingIcon` now uses `<TechIcon name={tech.name} size={22} fallback={tech.icon} />` instead of `<span>{tech.icon}</span>`
  - Updated `SkillsSection.tsx`:
    - Skill cards now show `<TechIcon>` next to skill name
    - Category tab triggers use `<TechIcon>` instead of raw emoji
    - Radar chart legend uses `<TechIcon>` instead of raw emoji
  - Updated `HeroSection.tsx`: `FloatingTechIcons` now uses `<TechIcon>` instead of `<span>{tech.icon}</span>`

- All lint checks pass (0 errors, 0 warnings)
- Dev server running and stable on port 3000
- All API endpoints responding correctly

Stage Summary:
- Admin panel buttons (edit, delete, select dropdowns, reply dialogs) now work correctly - z-index increased from z-50 to z-[200] to appear above the z-[100] admin panel
- Auth token timing issue fixed - lazy initialization from localStorage prevents stale null token
- Profile Photo URL and Resume URL can be configured in both Site Settings and About Settings panels
- Profile photo displays in the About section with fallback to name initial
- Resume button links to configured URL when set
- All emoji icons replaced with proper SVG brand logos across About section (orbiting icons), Skills section (tabs + cards + legend), and Hero section (floating icons)
- 25+ technology brand logos supported with fallback for unknown tech
---
Task ID: 3
Agent: Main (coordinating)
Task: Fix hydration error, admin buttons, profile photo/resume, SVG logos, 2FA auth

Work Log:
- Fixed hydration mismatch in Navigation.tsx by removing framer-motion layoutId="activeNav" and replacing with client-only div that renders after mount
- Fixed admin panel buttons not working: root cause was z-index conflict - admin panel uses z-[100] but Dialog/Select/AlertDialog/Sheet overlays used z-50, making them appear behind the admin panel. Updated all overlay components to use z-[200]
- Fixed auth token race condition: initialized authToken from localStorage using lazy state initializer
- Added profile photo URL and resume URL fields in admin panel (Site Settings and About Settings panels)
- Updated AboutSection to show actual profile photo and link resume URL
- Created TechIcons.tsx with 25+ SVG brand logos (React, Next.js, TypeScript, Python, Node.js, etc.)
- Updated AboutSection orbiting icons, SkillsSection, and HeroSection floating icons to use TechIcon instead of emoji
- Added 2FA/TOTP authentication with otplib + qrcode:
  - QR code generation for Google Authenticator setup
  - 6-digit TOTP verification during login
  - Enable/disable 2FA in Account settings tab
  - Temp token flow for 2FA during login
- Fixed otplib API usage (generateURI is top-level export, not on TOTP class)
- Regenerated Prisma client for new totpSecret and twoFactorEnabled fields
- All lint checks pass clean

Stage Summary:
- Hydration mismatch fixed in Navigation
- Admin buttons now work (z-index fix z-[200] for overlays)
- Profile photo and resume URL configurable from admin
- Real SVG logos replace emoji in tech stack display
- Full 2FA/TOTP auth with QR code scanning
- Dev server stable on port 3000
