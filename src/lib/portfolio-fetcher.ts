import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/cache-utils';

const CACHE_TTL = 3600;

export const getCachedProjects = unstable_cache(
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

export const getCachedSkills = unstable_cache(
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

export const getCachedCertificates = unstable_cache(
  async () => db.certificate.findMany({ orderBy: { order: 'asc' } }),
  ['portfolio-certificates'],
  { tags: [CACHE_TAGS.CERTIFICATES], revalidate: CACHE_TTL }
);

export const getCachedServices = unstable_cache(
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

export const getCachedTestimonials = unstable_cache(
  async () => db.testimonial.findMany({ where: { status: 'approved' }, orderBy: { createdAt: 'desc' } }),
  ['portfolio-testimonials'],
  { tags: [CACHE_TAGS.TESTIMONIALS], revalidate: CACHE_TTL }
);

export const getCachedSocialLinks = unstable_cache(
  async () => db.socialLink.findMany({ where: { visible: true }, orderBy: { order: 'asc' } }),
  ['portfolio-socialLinks'],
  { tags: [CACHE_TAGS.SOCIAL_LINKS], revalidate: CACHE_TTL }
);

export const getCachedTimeline = unstable_cache(
  async () => db.timeline.findMany({ orderBy: { order: 'asc' } }),
  ['portfolio-timeline'],
  { tags: [CACHE_TAGS.TIMELINE], revalidate: CACHE_TTL }
);

export const getCachedSiteConfig = unstable_cache(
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
