---
Task ID: 1
Agent: Main Agent
Task: Fix hydration mismatch, light theme text, service poster, profile image, footer, certificate modal, SEO, admin gate

Work Log:
- Fixed hydration mismatch by using useSyncExternalStore for hash-based section routing instead of useState+useEffect
- Fixed light theme text visibility: updated gradient-text CSS for light mode (darker gradients), fixed TestimonialsSection text-violet-300→text-violet-600, footer gradient text, ServicesSection hover colors
- Fixed service poster images: added onError handler, state-based poster visibility, conditional icon display
- Redesigned AboutSection profile: bigger image (w-44/w-52), 6 programming/tool icons (React, TS, Node, Python, Tailwind, Git) with SVG brand logos, clean single-ring orbit animation, no hover effects (pointer-events-none)
- Footer redesigned by subagent: 5-column layout, animated gradient border, social icons, newsletter, floating back-to-top
- Certificate modal enhanced by subagent: zoom capability, larger dialog, better image display, prominent View button
- Added SEO: comprehensive metadata in layout.tsx, JSON-LD structured data, robots config, OpenGraph
- Added admin gate: TOTP code entry before login, 3 attempts then 1-hour lockout, accessible via #google-authentication-code or #admin

Stage Summary:
- Hydration mismatch fixed with useSyncExternalStore approach
- Light theme fully visible with proper dark:/light color variants
- Profile image bigger with 6 brand SVG icons orbiting cleanly
- Admin panel has TOTP gate before login (3 attempts, 1hr lockout)
- SEO enhanced with metadata + JSON-LD
- All lint checks pass, dev server running
