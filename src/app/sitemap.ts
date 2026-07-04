import { MetadataRoute } from 'next';
import { db as prisma } from '@/lib/db';

// force-dynamic: Google always gets fresh sitemap reflecting current DB state.
// When you add/delete/update any project, service, blog post, or certificate
// in the admin panel, the sitemap automatically reflects the change on next crawl.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const now = new Date();

  // Static pages — always included regardless of DB state
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/skills`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/certificates`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    // Legal pages — always included even if not in DB yet
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/resume`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  try {
    // ✅ Dynamic project URLs — only CURRENTLY EXISTING projects appear.
    // If a project is deleted from admin panel, it vanishes from sitemap on next crawl.
    const projects = await prisma.project.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    });

    // ✅ Dynamic service URLs — reflects real-time service list from DB
    const services = await prisma.service.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    });

    // ✅ Dynamic certificate URLs
    const certificates = await prisma.certificate.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    });

    // ✅ Dynamic documents: blog posts + legal pages from DB
    // Only 'published' documents appear — draft/deleted posts are excluded automatically
    const documents = await prisma.document.findMany({
      where: { status: 'published' },
      select: { type: true, key: true, slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: 'desc' },
    });

    // Map dynamic URLs
    const projectUrls: MetadataRoute.Sitemap = projects.map((project) => ({
      url: `${baseUrl}/project/${project.slug}`,
      lastModified: project.updatedAt || now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    const serviceUrls: MetadataRoute.Sitemap = services.map((service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: service.updatedAt || now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    const certificateUrls: MetadataRoute.Sitemap = certificates.map((cert) => ({
      url: `${baseUrl}/certificate/${cert.slug}`,
      lastModified: cert.updatedAt || now,
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    }));

    // Blog posts — published only (drafts/deleted are automatically excluded)
    const blogUrls: MetadataRoute.Sitemap = documents
      .filter((d) => d.type === 'blog')
      .map((post) => ({
        url: `${baseUrl}/blog/${post.slug}`,
        lastModified: post.updatedAt || now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));

    // Legal pages from DB (privacy/terms) — override static entries with real updatedAt
    const legalFromDb: MetadataRoute.Sitemap = documents
      .filter((d) => d.type === 'page')
      .map((page) => ({
        url: `${baseUrl}/${
          page.key === 'privacy-policy'
            ? 'privacy'
            : page.key === 'terms-conditions'
            ? 'terms'
            : page.slug
        }`,
        lastModified: page.updatedAt || now,
        changeFrequency: 'yearly' as const,
        priority: 0.4,
      }));

    // Merge: if legal pages are in DB, use those (with real updatedAt);
    // otherwise static fallback already included above ensures they appear.
    const staticWithoutLegal = staticPages.filter(
      (p) => !p.url.endsWith('/privacy') && !p.url.endsWith('/terms')
    );
    const legalEntries =
      legalFromDb.length > 0
        ? legalFromDb
        : staticPages.filter(
            (p) => p.url.endsWith('/privacy') || p.url.endsWith('/terms')
          );

    return [
      ...staticWithoutLegal,
      ...legalEntries,
      ...blogUrls,
      ...projectUrls,
      ...serviceUrls,
      ...certificateUrls,
    ];
  } catch (error) {
    console.error('Error generating dynamic sitemap:', error);
    // Fallback: return static pages only — never return empty sitemap
    return staticPages;
  }
}
