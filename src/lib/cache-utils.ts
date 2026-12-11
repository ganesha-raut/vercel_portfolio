import { revalidateTag } from 'next/cache';
/**
 * Cache tags for each section.
 * Used with Next.js revalidateTag() for targeted cache invalidation.
 * When admin creates/updates/deletes data, only the relevant section's cache
 * is cleared — not the entire cache.
 */
export const CACHE_TAGS = {
  PORTFOLIO_DATA: 'portfolio-data',
  PROJECTS: 'projects',
  SKILLS: 'skills',
  CERTIFICATES: 'certificates',
  SERVICES: 'services',
  SERVICE_DETAIL: 'service-detail',
  TESTIMONIALS: 'testimonials',
  TIMELINE: 'timeline',
  SOCIAL_LINKS: 'socialLinks',
  SITE_CONFIG: 'siteConfig',
} as const;

export type CacheSection = keyof typeof CACHE_TAGS;

/**
 * Invalidate cache for a specific section using Next.js granular cache tags.
 */
export async function revalidateSection(section: CacheSection) {
  try {
    const tag = CACHE_TAGS[section];
    revalidateTag(tag, { expire: 0 });
    // Clear cached vector store singleton without creating a circular import
    const g = globalThis as unknown as {
      __gravitasPortfolioVectorState?: unknown;
      __gravitasPortfolioVectorPromise?: unknown;
      __gravitasResponseCache?: Map<string, unknown>;
    };
    g.__gravitasPortfolioVectorState = null;
    g.__gravitasPortfolioVectorPromise = null;
    g.__gravitasResponseCache?.clear();
    console.log(`Successfully invalidated cache for tag: ${tag}`);
  } catch (error) {
    console.error(`Failed to revalidate section ${section}:`, error);
  }
}

/**
 * All cache tags used by the portfolio-data aggregated endpoint.
 * Attach these to the cached response so any section invalidation also
 * invalidates the aggregated data.
 */
export const ALL_PORTFOLIO_TAGS = Object.values(CACHE_TAGS);
