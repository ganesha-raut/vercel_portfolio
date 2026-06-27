'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { API } from '@/lib/api-config';
import {
  skillCategories as staticSkillCategories,
  techStack as staticTechStack,
  personalInfo as staticPersonalInfo,
  stats as staticStats,
  typingTexts as staticTypingTexts,
  projects as staticProjects,
  certificates as staticCertificates,
  services as staticServices,
  testimonials as staticTestimonials,
  timeline as staticTimeline,
} from '@/lib/portfolio-data';

interface PortfolioDataInner {
  projects: typeof staticProjects;
  skillCategories: typeof staticSkillCategories;
  certificates: typeof staticCertificates;
  services: typeof staticServices;
  testimonials: typeof staticTestimonials;
  timeline: typeof staticTimeline;
  socialLinks: Array<{ id: string; platform: string; url: string; icon: string; visible: boolean; order: number }>;
  techStack: typeof staticTechStack;
  personalInfo: typeof staticPersonalInfo;
  stats: typeof staticStats;
  typingTexts: string[];
  aboutFunFacts: Array<{ icon: string; label: string; description: string; color: string }>;
  profilePhoto: string;
  resumeUrl: string;
  loading: boolean;
}

export interface PortfolioData extends PortfolioDataInner {
  refresh: () => void;
}

const defaultData: PortfolioDataInner = {
  projects: [],
  skillCategories: [],
  certificates: [],
  services: [],
  testimonials: [],
  timeline: [],
  socialLinks: [],
  techStack: staticTechStack,
  personalInfo: staticPersonalInfo,
  stats: staticStats,
  typingTexts: staticTypingTexts,
  aboutFunFacts: [],
  profilePhoto: '',
  resumeUrl: '',
  loading: true,  // Start true so shimmer loading skeletons display on first load
};

function stripHtmlTags(str: string): string {
  return str.replace(/<[^>]*>/g, '').trim();
}

function transformApiData(apiData: Record<string, unknown>): PortfolioDataInner {
  const siteConfig = apiData.siteConfig as Record<string, unknown> | undefined;
  const rawCategoryIcons = siteConfig?.categoryIcons;
  // Ensure categoryIcons is a plain object, not an array or string
  const categoryIcons: Record<string, string> =
    rawCategoryIcons && typeof rawCategoryIcons === 'object' && !Array.isArray(rawCategoryIcons)
      ? rawCategoryIcons as Record<string, string>
      : {};

  const allCategoryNames = new Set([
    ...Object.keys(apiData.skillCategories || {}),
    ...Object.keys(categoryIcons).filter(k => k.trim() !== '' && isNaN(Number(k)))
  ]);

  const apiSkillCategories = allCategoryNames.size > 0
      ? Array.from(allCategoryNames)
          .filter(name => name.trim() !== '' && isNaN(Number(name)))
          .map((name) => {
            const skillArr = ((apiData.skillCategories as Record<string, unknown>)?.[name] || []) as Array<{ name: string; level: number; icon: string }>;
            return {
              name,
              icon: categoryIcons[name] || skillArr[0]?.icon || '',
              skills: skillArr.map((s) => ({ name: s.name, level: s.level, icon: s.icon || '' })),
            };
          })
      : [];


  const rawPersonalInfo = siteConfig?.personalInfo as any;
  const apiPersonalInfo = rawPersonalInfo
    ? {
        ...staticPersonalInfo,
        ...rawPersonalInfo,
        // Just trim - React auto-escapes JSX text content so special chars display safely
        name: rawPersonalInfo.name ? (typeof rawPersonalInfo.name === 'string' ? rawPersonalInfo.name.trim() : '') : staticPersonalInfo.name,
        social: {
          ...staticPersonalInfo.social,
          ...(rawPersonalInfo.social || {}),
        },
      }
    : staticPersonalInfo;

  return {
    projects: (apiData.projects as PortfolioDataInner['projects']) || [],
    skillCategories: apiSkillCategories,
    certificates: (apiData.certificates as PortfolioDataInner['certificates']) || [],
    services: (apiData.services as PortfolioDataInner['services']) || [],
    testimonials: (apiData.testimonials as PortfolioDataInner['testimonials']) || [],
    timeline: (apiData.timeline as PortfolioDataInner['timeline']) || [],
    socialLinks: (apiData.socialLinks as PortfolioDataInner['socialLinks']) || [],
    techStack: staticTechStack,
    personalInfo: apiPersonalInfo,
    stats: (siteConfig?.stats as Array<unknown>)?.length ? siteConfig!.stats as PortfolioDataInner['stats'] : staticStats,
    typingTexts: (siteConfig?.typingTexts as Array<string>)?.length ? siteConfig!.typingTexts as string[] : staticTypingTexts,
    aboutFunFacts: Array.isArray(siteConfig?.about_fun_facts) ? siteConfig!.about_fun_facts as PortfolioDataInner['aboutFunFacts'] : [],
    profilePhoto: (siteConfig?.profile_photo as string) || '',
    resumeUrl: (siteConfig?.resume_url as string) || '',
    loading: false,
  };
}

export function usePortfolioData(initialData?: any): PortfolioData {
  const [data, setData] = useState<PortfolioDataInner>(() => {
    if (initialData) {
      return transformApiData(initialData);
    }
    return defaultData;
  });
  const refreshRef = useRef<() => void>(() => {});
  const lastFetchRef = useRef<number>(0);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        // Add cache-busting headers and timestamp to force fresh data
        const timestamp = Date.now();
        const url = `${API.PORTFOLIO_DATA}?t=${timestamp}`;
        
        const res = await fetch(url, {
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
            'Expires': '0',
          },
        });
        
        if (!res.ok) {
          throw new Error('API request failed');
        }
        if (cancelled) return;
        const apiData = await res.json();
        if (!cancelled) {
          setData(transformApiData(apiData));
          lastFetchRef.current = timestamp;
        }
      } catch {
        if (!cancelled) {
          setData((prev) => ({ ...prev, loading: false }));
        }
      }
    }

    // Initial fetch - skip if initialData was provided
    if (!initialData) {
      fetchData();
    } else {
      lastFetchRef.current = Date.now();
    }

    refreshRef.current = () => {
      fetchData();
    };

    // Only set up polling and focus listeners for the admin dashboard
    const isAdminRoute = typeof window !== 'undefined' && window.location.pathname.startsWith('/lordthongs');
    let handleFocus: (() => void) | undefined = undefined;

    if (isAdminRoute) {
      // Setup polling - refetch every 60 seconds to catch admin updates
      pollIntervalRef.current = setInterval(() => {
        fetchData();
      }, 60000);

      // Setup focus listener - refetch when user returns to tab (with a 45-second cooldown to prevent page-wide render thrashing)
      handleFocus = () => {
        const now = Date.now();
        if (now - lastFetchRef.current > 45000) {
          fetchData();
        }
      };

      if (typeof window !== 'undefined') {
        window.addEventListener('focus', handleFocus);
      }
    }

    return () => {
      cancelled = true;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      if (typeof window !== 'undefined' && handleFocus) {
        window.removeEventListener('focus', handleFocus);
      }
    };
  }, []);

  const refresh = useCallback(() => {
    refreshRef.current();
  }, []);

  return useMemo(() => ({ ...data, refresh }), [data, refresh]);
}
