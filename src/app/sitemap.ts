import { MetadataRoute } from 'next';
import { db as prisma } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';

  try {
    // Fetch all projects for dynamic URLs
    const projects = await prisma.project.findMany({
      select: { id: true, updatedAt: true },
    });

    // Fetch all services for dynamic URLs
    const services = await prisma.service.findMany({
      select: { id: true, updatedAt: true },
    });

    // Fetch certificates for dynamic URLs
    const certificates = await prisma.certificate.findMany({
      select: { id: true, updatedAt: true },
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
        url: `${baseUrl}/#hero`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/#about`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      },
      {
        url: `${baseUrl}/#skills`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
      {
        url: `${baseUrl}/#services`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
      {
        url: `${baseUrl}/#projects`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.9,
      },
      {
        url: `${baseUrl}/#testimonials`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.7,
      },
      {
        url: `${baseUrl}/#certificates`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority: 0.7,
      },
      {
        url: `${baseUrl}/#contact`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      },
    ];

    // Dynamic project URLs
    const projectUrls: MetadataRoute.Sitemap = projects.map((project) => ({
      url: `${baseUrl}/projects/${project.id}`,
      lastModified: project.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    // Dynamic service URLs
    const serviceUrls: MetadataRoute.Sitemap = services.map((service) => ({
      url: `${baseUrl}/services/${service.id}`,
      lastModified: service.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    // Dynamic certificate URLs
    const certificateUrls: MetadataRoute.Sitemap = certificates.map((cert) => ({
      url: `${baseUrl}/certificates/${cert.id}`,
      lastModified: cert.updatedAt || new Date(),
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    }));

    return [...staticPages, ...projectUrls, ...serviceUrls, ...certificateUrls];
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
