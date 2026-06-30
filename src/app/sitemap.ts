import { MetadataRoute } from 'next';
import { db as prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  try {
    // Fetch all projects for dynamic URLs
    const projects = await prisma.project.findMany({
      select: { slug: true, updatedAt: true },
    });

    // Fetch all services for dynamic URLs
    const services = await prisma.service.findMany({
      select: { slug: true, updatedAt: true },
    });

    // Fetch certificates for dynamic URLs
    const certificates = await prisma.certificate.findMany({
      select: { slug: true, updatedAt: true },
    });

    const documents = await prisma.document.findMany({
      where: { status: 'published' },
      select: { type: true, key: true, slug: true, updatedAt: true },
    });

    // Base pages with sections
    const staticPages: MetadataRoute.Sitemap = [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 1.0,
      },
      {
        url: `${baseUrl}/about`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/skills`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
      {
        url: `${baseUrl}/services`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/projects`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/certificates`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      },
      {
        url: `${baseUrl}/blog`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
      {
        url: `${baseUrl}/contact`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
    ];

    // Dynamic project URLs
    const projectUrls: MetadataRoute.Sitemap = projects.map((project) => ({
      url: `${baseUrl}/project/${project.slug}`,
      lastModified: project.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    // Dynamic service URLs
    const serviceUrls: MetadataRoute.Sitemap = services.map((service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: service.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    // Dynamic certificate URLs
    const certificateUrls: MetadataRoute.Sitemap = certificates.map((cert) => ({
      url: `${baseUrl}/certificate/${cert.slug}`,
      lastModified: cert.updatedAt || new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    }));

    // Dynamic legal pages
    const legalPages = documents.filter(d => d.type === 'page');
    const legalUrls: MetadataRoute.Sitemap = legalPages.map(page => ({
      url: `${baseUrl}/${page.slug === 'privacy-policy' ? 'privacy' : page.slug === 'terms-conditions' ? 'terms' : page.slug}`,
      lastModified: page.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }));

    // Dynamic blog posts
    const blogPosts = documents.filter(d => d.type === 'blog');
    const blogUrls: MetadataRoute.Sitemap = blogPosts.map(post => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: post.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    return [
      ...staticPages,
      ...projectUrls,
      ...serviceUrls,
      ...certificateUrls,
      ...legalUrls,
      ...blogUrls
    ];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    // Return basic sitemap if DB query fails
    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 1.0,
      },
    ];
  }
}
