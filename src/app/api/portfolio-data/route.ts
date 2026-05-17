import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

// Disable caching for portfolio-data to ensure updates appear immediately
// Set to 0 for no caching, or use revalidate() in admin routes to clear cache on updates
export const revalidate = 60; // Cache for 60 seconds - admin updates will clear this

export async function GET() {
  try {
    // Fetch all data in parallel for efficiency
    const [projects, skills, certificates, services, testimonials, socialLinks, timeline, siteConfigs] = await Promise.all([
      db.project.findMany({ orderBy: { order: 'asc' } }),
      db.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] }),
      db.certificate.findMany({ orderBy: { order: 'asc' } }),
      db.service.findMany({ orderBy: { order: 'asc' } }),
      db.testimonial.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } }),
      db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
      db.timeline.findMany({ orderBy: { order: 'asc' } }),
      db.siteConfig.findMany(),
    ]);

    // Parse JSON fields in projects
    const parsedProjects = projects.map((p) => ({
      ...p,
      techStack: safeJsonParse<string[]>(p.techStack, []),
      features: safeJsonParse<string[]>(p.features, []),
      images: safeJsonParse<string[]>(p.images, []),
    }));

    // Parse JSON fields in services
    const parsedServices = services.map((s) => ({
      ...s,
      features: safeJsonParse<string[]>(s.features, []),
    }));

    // Group skills by category
    const skillCategories = (skills as any[]).reduce((acc: Record<string, any[]>, skill: any) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    }, {} as Record<string, any[]>);

    // Parse site config into key-value map
    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }

    // Set headers to prevent aggressive browser caching
    const response = NextResponse.json({
      projects: parsedProjects,
      skills,
      skillCategories,
      certificates,
      services: parsedServices,
      testimonials,
      socialLinks,
      timeline,
      siteConfig: configMap,
    });

    // Add cache-control headers for better control
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    
    return response;
  } catch (error) {
    console.error('Failed to fetch portfolio data:', error);
    return NextResponse.json({ error: 'Failed to fetch portfolio data' }, { status: 500 });
  }
}
