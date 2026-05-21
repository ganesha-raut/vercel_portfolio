/**
 * Centralized API Configuration
 * 
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * DEPLOYMENT: Change ONLY the NEXT_PUBLIC_API_URL environment variable or
 * the BASE_URL constant below when deploying to any domain.
 * All API calls across the app will use this base URL automatically.
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * 
 * For local development: leave as empty string (uses relative paths)
 * For production: set NEXT_PUBLIC_API_URL env var to your domain, e.g., "https://yourdomain.com"
 *   Or directly change BASE_URL below
 */

// ─── BASE URL CONFIGURATION ─────────────────────────────────────────────────
// Priority: 1. NEXT_PUBLIC_API_URL env var  2. BASE_URL constant below
const BASE_URL = (typeof window !== 'undefined' && (window as any).__NEXT_DATA__?.runtimeConfig?.apiUrl) || '';

// ─── API ENDPOINTS ──────────────────────────────────────────────────────────
// All API paths are defined here. Import and use these in any component.

export const API = {
  // Base
  BASE_URL,

  // Portfolio data (aggregated)
  PORTFOLIO_DATA: `${BASE_URL}/api/portfolio-data`,

  // Projects
  PROJECTS: `${BASE_URL}/api/projects`,
  PROJECT_BY_ID: (id: string) => `${BASE_URL}/api/projects/${id}`,
  PROJECT_LIKE: (id: string) => `${BASE_URL}/api/projects/${id}/like`,
  PROJECT_VIEW: (id: string) => `${BASE_URL}/api/projects/${id}/view`,

  // Skills
  SKILLS: `${BASE_URL}/api/skills`,
  SKILL_BY_ID: (id: string) => `${BASE_URL}/api/skills/${id}`,

  // Certificates
  CERTIFICATES: `${BASE_URL}/api/certificates`,
  CERTIFICATE_BY_ID: (id: string) => `${BASE_URL}/api/certificates/${id}`,

  // Services
  SERVICES: `${BASE_URL}/api/services`,
  SERVICE_BY_ID: (id: string) => `${BASE_URL}/api/services/${id}`,

  // Testimonials
  TESTIMONIALS: `${BASE_URL}/api/testimonials`,
  TESTIMONIAL_BY_ID: (id: string) => `${BASE_URL}/api/testimonials/${id}`,

  // Timeline
  TIMELINE: `${BASE_URL}/api/timeline`,
  TIMELINE_BY_ID: (id: string) => `${BASE_URL}/api/timeline/${id}`,

  // Social Links
  SOCIAL_LINKS: `${BASE_URL}/api/social-links`,
  SOCIAL_LINK_BY_ID: (id: string) => `${BASE_URL}/api/social-links/${id}`,
  SOCIAL_LINKS_ALL: `${BASE_URL}/api/social-links?all=true`,

  // Contact
  CONTACT: `${BASE_URL}/api/contact`,
  CONTACT_MESSAGES: `${BASE_URL}/api/contact-messages`,
  CONTACT_REPLY: `${BASE_URL}/api/contact-messages/reply`,

  // Subscribe
  SUBSCRIBE: `${BASE_URL}/api/subscribe`,

  // Stats
  STATS: `${BASE_URL}/api/stats`,

  // Chat (AI Chatbot)
  CHAT: `${BASE_URL}/api/chat`,

  // SMTP Configuration
  SMTP: `${BASE_URL}/api/smtp`,

  // Site Configuration
  SITE_CONFIG: `${BASE_URL}/api/site-config`,

  // Announcements
  ANNOUNCEMENTS: `${BASE_URL}/api/announcements`,

  // Image Proxy
  IMAGE_PROXY: (url: string) => `${BASE_URL}/api/image-proxy?url=${encodeURIComponent(url)}`,

  // Admin Auth
  ADMIN_LOGIN: `${BASE_URL}/api/admin/login`,
  ADMIN_VERIFY: `${BASE_URL}/api/admin/verify`,
  ADMIN_LOGOUT: `${BASE_URL}/api/admin/logout`,
  ADMIN_ACCOUNT: `${BASE_URL}/api/admin/account`,

  // Admin 2FA
  ADMIN_2FA_SETUP: `${BASE_URL}/api/admin/2fa/setup`,
  ADMIN_2FA_ENABLE: `${BASE_URL}/api/admin/2fa/enable`,
  ADMIN_2FA_DISABLE: `${BASE_URL}/api/admin/2fa/disable`,
  ADMIN_2FA_VERIFY: `${BASE_URL}/api/admin/2fa/verify`,
  ADMIN_2FA_GATE: `${BASE_URL}/api/admin/2fa/gate-verify`,
} as const;

/**
 * Helper function to build API URLs with the base URL
 * Use this for any dynamic API paths not listed above
 */
export function buildApiUrl(path: string): string {
  // Ensure path starts with /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${BASE_URL}${normalizedPath}`;
}

export default API;
