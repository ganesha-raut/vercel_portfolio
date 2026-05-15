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
