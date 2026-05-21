import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  // Pull base URL from environment or fallback to production URL
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://ganeshraut.vercel.app';

  return {
    rules: {
      userAgent: '*',
      allow: [
        '/',
        '/projects/',
        '/services/',
        '/certificates/',
      ],
      disallow: [
        '/lordthongs', // Admin panel path
        '/api/admin/', // Secure admin endpoints
        '/api/smtp',
        '/api/site-config',
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
