---
Task ID: 1
Agent: Main Agent
Task: Fix 502 Bad Gateway and get the portfolio site running

Work Log:
- Diagnosed that the dev server was completely down, causing 502 Bad Gateway
- Fixed `next.config.ts` by removing `output: "standalone"` which was incompatible with dev mode and caused instability
- Added `allowedDevOrigins: [".space-z.ai"]` to fix cross-origin warnings from preview panel
- Changed Prisma logging from `['query']` to `['error', 'warn']` to reduce I/O overhead
- Converted AdminDashboard and ProjectDetail to dynamic imports (`next/dynamic`) to reduce initial bundle size from 93KB+ admin dashboard
- Updated `page.tsx` to support project detail navigation with `projectId` prop
- Updated `ProjectDetail.tsx` to accept both `project` and `projectId` props
- Fixed `ProjectsSection.tsx` to properly use `onNavigate` prop
- Verified all lint checks pass cleanly
- Started dev server and confirmed it serves pages correctly

Stage Summary:
- Dev server is running on port 3000
- Main page returns 200 OK
- API endpoint `/api/portfolio-data` returns 200 OK with all portfolio data
- Dynamic imports reduce initial memory footprint
- Site is accessible via preview panel
