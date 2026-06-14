# Task Checklist - Chatbot Features & Dynamic SEO Pages Implementation

- [x] Port and Optimize Chatbot Components
  - [x] Port `ChatBubbleFixed.tsx` (Double-action floating button, right-side position)
  - [x] Port `ChatHeader.tsx` (Premium glassmorphic header)
  - [x] Port `ChatInput.tsx` (Auto-growing input, privacy note)
  - [x] Port `QuickActions.tsx` (Initial quick prompt buttons)
  - [x] Port `StreamingIndicator.tsx` (Pulsing loading dots)
  - [x] Port `ThinkingDisplay.tsx` (Collapsible reasoning view with dark mode compatibility)
  - [x] Port `CardRenderer.tsx` (Project, Certificate, and Service rich cards)
  - [x] Port `MarkdownRenderer.tsx` (Markdown with tables, code copy buttons, full dark-mode legibility)
  - [x] Port `EnhancedMessageBubble.tsx` (Bubble orchestrator)
  - [x] Port `useStreamingChat.ts` (SSE stream parser hook)

- [x] Refactor and Integrate Chatbot Layout
  - [x] Replace `AIChatbot.tsx` with the new integrated layout
  - [x] Verify all prop matches (e.g., `onSend` and `onSelect` inputs)
  - [x] Verify and update `src/app/page.tsx` integration

- [x] Implement Streaming Multi-Agent Backend
  - [x] Refactor `/api/chat` to support streaming SSE format
  - [x] Construct the Multi-Agent Router & Specialists (Portfolio, Services, Contact)
  - [x] Implement actual DB queries in the backend to attach rich card data
  - [x] Stream thinking process, answer chunks, and entities in real time

- [x] Refined Chatbot Polish (Previous Additions)
  - [x] **Filter Projects vs. Certificates** (Split portfolio route cards based on user intent keywords like `certif` or `degree`)
  - [x] **Fix Horizontal Carousel Overflows** (Added Tailwind classes `w-full max-w-full overflow-hidden min-w-0` to scroll container wrapper and customized scroll bars)
  - [x] **Implement Direct Meeting Booking Cards** (Added popular free booking service card in contact route dynamically utilizing site config owner email mailto fallback)
  - [x] **Implement Auto-Open Onboarding Animation** (Added checks for `sessionStorage` to automatically expand chatbot on first page load for 5s, introducing features before minimizing gracefully)
  - [x] **Support Deep-Linked Project Detail URLs** (Linked chatbot cards with `#project/<projectId>` hashes and updated `page.tsx` useHashSection listener to auto-open specific ProjectDetail modals directly)

- [x] Dynamic SSR SEO Pages (New Task)
  - [x] Create `/projects/[id]` SSR page (`src/app/projects/[id]/page.tsx`) with Prisma fetch and rich dynamic metadata
  - [x] Create `/services/[id]` SSR page (`src/app/services/[id]/page.tsx`) for service details SEO
  - [x] Create `/certificates/[id]` SSR page (`src/app/certificates/[id]/page.tsx`) for certificate details SEO
  - [x] Create `/robots.ts` crawling instructions (`src/app/robots.ts`) allowing Google bots and indexing sitemaps
  - [ ] Add dynamic detail links (`/projects/[id]`, `/services/[id]`, `/certificates/[id]`) inside chatbot cards for optimal navigation

- [x] Performance & Warning Fixes (New Task)
  - [x] **0ms Page Interaction Transitions**: Optimized `ProjectsSection.tsx` to use the instant client-side SPA section transition (`onNavigate`) when clicking a project card, completely eliminating the 2-second dynamic route navigation delay.
  - [x] **Chatbot On-Mount Network Bypass**: Removed the redundant `/api/site-config` mount fetch inside `AIChatbot.tsx` and refactored it to consume the global cached `usePortfolio()` context. This removes an unnecessary Supabase query on every page load.
  - [x] **Lottie Preload Warning Fix**: Appended the `script.crossOrigin = 'anonymous'` property to the dynamic web component script element inside `HeroSection.tsx` to align credentials mode with browser link preloading.
  - [x] **Recharts Sizing Warning Fix**: Added `minWidth={0}` and `minHeight={0}` to the ResponsiveContainer in `chart.tsx` to suppress console sizing warnings on page mount.

- [/] Chatbot Experience Polish (New Task)
  - [ ] Prevent featured card injections on `general` fallback / greetings unless explicitly requested
  - [ ] Add Ganesha's boss phone number to database RAG context loading in `getContactContext`
  - [ ] Modify specialist prompts in `buildSystemPrompt` to allow deep, extensive, detailed technical answers (HTML, Code, markdown tables, multi-line)

- [/] Admin Panel Bug Fixes
  - [ ] Fix skill/category deletion `AlertDialog` race condition in `AdminDashboard.tsx`
  - [ ] Update `deleteItem` dependencies in `AdminDashboard.tsx` to prevent stale closure bugs

- [ ] Verification & Polish
  - [ ] Test skill and category deletion in Admin panel
  - [ ] Test chatbot greetings card suppression
  - [ ] Test contact route phone number response
  - [ ] Test deep technical query responses and detailed markdown answers
  - [ ] Verify chatbot card dynamic detail links open properly in a new tab


