import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-utils';

const CACHE_TTL = 3600;

const devCache: Record<string, { data: any; expiry: number }> = {};

// Helper to bypass cache in development mode to avoid stale/empty cache states
// Uses a 5-second short-lived in-memory cache in development to eliminate remote Supabase DB latency during hot reloads and navigations
function cacheWrapper<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  keyParts: string[],
  options: { tags: string[]; revalidate: number }
): T {
  if (process.env.NODE_ENV === 'development') {
    const cacheKey = keyParts.join('-');
    return (async (...args: any[]) => {
      const now = Date.now();
      const cached = devCache[cacheKey];
      if (cached && cached.expiry > now) {
        return cached.data;
      }
      const data = await fn(...args);
      devCache[cacheKey] = { data, expiry: now + 5000 }; // 5-second TTL
      return data;
    }) as unknown as T;
  }
  return unstable_cache(fn, keyParts, options) as unknown as T;
}

export const getCachedProjects = cacheWrapper(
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

export const getCachedSkills = cacheWrapper(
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

export const getCachedCertificates = cacheWrapper(
  async () => db.certificate.findMany({ orderBy: { order: 'asc' } }),
  ['portfolio-certificates'],
  { tags: [CACHE_TAGS.CERTIFICATES], revalidate: CACHE_TTL }
);

function parseService(s: any) {
  return {
    ...s,
    galleryImages: safeJsonParse<string[]>(s.galleryImages, []),
    heroData: safeJsonParse(s.heroData, {}),
    features: safeJsonParse(s.features, []),
    benefits: safeJsonParse(s.benefits, []),
    process: safeJsonParse(s.process, []),
    pricingPlans: safeJsonParse(s.pricingPlans, []),
    techStack: safeJsonParse(s.techStack, []),
    relatedProjects: safeJsonParse<string[]>(s.relatedProjects, []),
    serviceTestimonials: safeJsonParse(s.serviceTestimonials, []),
    faqs: safeJsonParse(s.faqs, []),
    ctaData: safeJsonParse(s.ctaData, {}),
    seoJsonLd: safeJsonParse(s.seoJsonLd, {}),
  };
}

export const getCachedServices = cacheWrapper(
  async () => {
    const services = await db.service.findMany({ orderBy: { order: 'asc' } });
    return services.map(parseService);
  },
  ['portfolio-services'],
  { tags: [CACHE_TAGS.SERVICES], revalidate: CACHE_TTL }
);

const getCachedServiceBySlugFetcher = cacheWrapper(
  async (slug: string) => {
    console.log(`[DEBUG FETCH] Querying DB for service slug: "${slug}"`);
    const s = await db.service.findUnique({ where: { slug } });
    console.log(`[DEBUG FETCH] Result for slug "${slug}":`, s ? `Found (ID: ${s.id}, Title: ${s.title})` : 'Not Found');
    if (!s) return null;
    return parseService(s);
  },
  ['portfolio-service-detail'],
  { tags: [CACHE_TAGS.SERVICE_DETAIL], revalidate: CACHE_TTL }
);

export const getCachedServiceBySlug = (slug: string) => {
  return getCachedServiceBySlugFetcher(slug);
};

export const getCachedTestimonials = cacheWrapper(
  async () => db.testimonial.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } }),
  ['portfolio-testimonials'],
  { tags: [CACHE_TAGS.TESTIMONIALS], revalidate: CACHE_TTL }
);

export const getCachedSocialLinks = cacheWrapper(
  async () => db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
  ['portfolio-socialLinks'],
  { tags: [CACHE_TAGS.SOCIAL_LINKS], revalidate: CACHE_TTL }
);

export const getCachedTimeline = cacheWrapper(
  async () => db.timeline.findMany({ orderBy: { order: 'asc' } }),
  ['portfolio-timeline'],
  { tags: [CACHE_TAGS.TIMELINE], revalidate: CACHE_TTL }
);

export const getCachedSiteConfig = cacheWrapper(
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

export async function getPortfolioData() {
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

  return {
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
}
