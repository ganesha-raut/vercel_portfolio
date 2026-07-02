import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  return {
    rules: [
      {
        // All crawlers: allow everything except private/admin routes
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/lordthongs',
          '/lordthongs/',
          '/_next/',
          '/admin/',
        ],
      },
      {
        // Googlebot: extra crawl budget rules for rich content
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/api/',
          '/lordthongs',
          '/lordthongs/',
          '/admin/',
        ],
      },
      {
        // Bingbot: IndexNow compatible
        userAgent: 'Bingbot',
        allow: '/',
        disallow: ['/api/', '/lordthongs/', '/admin/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
