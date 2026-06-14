import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { CACHE_TAGS } from '@/lib/cache-utils';

export const dynamic = 'force-dynamic';

const CACHE_TTL = 3600;

// Individual Cached Fetchers
const getCachedProjects = unstable_cache(
  async () => {
    const projects = await db.project.findMany({ orderBy: { order: 'asc' } });
    return projects.map((p) => ({
      ...p,
      techStack: safeJsonParse<string[]>(p.techStack, []),
      features: safeJsonParse<string[]>(p.features, []),
      images: safeJsonParse<string[]>(p.images, []),
    }));
  },
  ['portfolio-projects'],
  { tags: [CACHE_TAGS.PROJECTS], revalidate: CACHE_TTL }
);

const getCachedSkills = unstable_cache(
  async () => {
    const skills = await db.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] });
    const skillCategories = skills.reduce((acc: Record<string, any[]>, skill: any) => {
      if (!acc[skill.category]) {
        acc[skill.category] = [];
      }
      acc[skill.category].push(skill);
      return acc;
    }, {} as Record<string, any[]>);
    return { skills, skillCategories };
  },
  ['portfolio-skills'],
  { tags: [CACHE_TAGS.SKILLS], revalidate: CACHE_TTL }
);

const getCachedCertificates = unstable_cache(
  async () => db.certificate.findMany({ orderBy: { order: 'asc' } }),
  ['portfolio-certificates'],
  { tags: [CACHE_TAGS.CERTIFICATES], revalidate: CACHE_TTL }
);

const getCachedServices = unstable_cache(
  async () => {
    const services = await db.service.findMany({ orderBy: { order: 'asc' } });
    return services.map((s) => ({
      ...s,
      features: safeJsonParse<string[]>(s.features, []),
    }));
  },
  ['portfolio-services'],
  { tags: [CACHE_TAGS.SERVICES], revalidate: CACHE_TTL }
);

const getCachedTestimonials = unstable_cache(
  async () => db.testimonial.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } }),
  ['portfolio-testimonials'],
  { tags: [CACHE_TAGS.TESTIMONIALS], revalidate: CACHE_TTL }
);

const getCachedSocialLinks = unstable_cache(
  async () => db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
  ['portfolio-socialLinks'],
  { tags: [CACHE_TAGS.SOCIAL_LINKS], revalidate: CACHE_TTL }
);

const getCachedTimeline = unstable_cache(
  async () => db.timeline.findMany({ orderBy: { order: 'asc' } }),
  ['portfolio-timeline'],
  { tags: [CACHE_TAGS.TIMELINE], revalidate: CACHE_TTL }
);

const getCachedSiteConfig = unstable_cache(
  async () => {
    const siteConfigs = await db.siteConfig.findMany();
    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      configMap[config.key] = safeJsonParse(config.value, config.value);
    }
    return configMap;
  },
  ['portfolio-siteConfig'],
  { tags: [CACHE_TAGS.SITE_CONFIG], revalidate: CACHE_TTL }
);


export async function GET() {
  try {
    // Fetch all sections concurrently from cache
    const [
      projects,
      skillsData,
      certificates,
      services,
      testimonials,
      socialLinks,
      timeline,
      siteConfig
    ] = await Promise.all([
      getCachedProjects(),
      getCachedSkills(),
      getCachedCertificates(),
      getCachedServices(),
      getCachedTestimonials(),
      getCachedSocialLinks(),
      getCachedTimeline(),
      getCachedSiteConfig()
    ]);

    const data = {
      projects,
      skills: skillsData.skills,
      skillCategories: skillsData.skillCategories,
      certificates,
      services,
      testimonials,
      socialLinks,
      timeline,
      siteConfig,
    };

    const response = NextResponse.json(data);

    // Prevent browser and CDN caching so client relies completely on API response
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    
    return response;
  } catch (error) {
    console.error('Failed to fetch portfolio data:', error);
    return NextResponse.json({ error: 'Failed to fetch portfolio data' }, { status: 500 });
  }
}
