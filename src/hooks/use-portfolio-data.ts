'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { API } from '@/lib/api-config';
import {
  projects as staticProjects,
  skillCategories as staticSkillCategories,
  certificates as staticCertificates,
  services as staticServices,
  testimonials as staticTestimonials,
  timeline as staticTimeline,
  techStack as staticTechStack,
  personalInfo as staticPersonalInfo,
  stats as staticStats,
  typingTexts as staticTypingTexts,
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
  techStack: [],
  personalInfo: {
    name: 'Loading...',
    title: '',
    bio: '',
    email: '',
    location: '',
    status: '',
    availability: '',
    social: {
      github: '',
      linkedin: '',
      twitter: '',
      portfolio: ''
    }
  } as unknown as typeof staticPersonalInfo,
  stats: [],
  typingTexts: [],
  aboutFunFacts: [],
  profilePhoto: '',
  resumeUrl: '',
  loading: true,
};

function stripHtmlTags(str: string): string {
  return str.replace(/<[^>]*>/g, '').trim();
}

// Escape HTML special characters so they display as text, not tags
function escapeHtmlCharacters(str: string): string {
  return str
    .replace(/&/g, '&amp;')   // Must be first!
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .trim();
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
          .filter(name => name.trim() !== '' && isNaN(Number(name))) // Filter out empty/numeric keys
          .map((name) => {
            const skillArr = ((apiData.skillCategories as Record<string, unknown>)?.[name] || []) as Array<{ name: string; level: number; icon: string }>;
            return {
              name,
              icon: categoryIcons[name] || skillArr[0]?.icon || '', // Category icon from admin OR first skill icon OR empty
              skills: skillArr.map((s) => ({ name: s.name, level: s.level, icon: s.icon || '' })), // ✅ KEEP skill.icon!
            };
          })
      : staticSkillCategories;


  const rawPersonalInfo = siteConfig?.personalInfo as any;
  const apiPersonalInfo = rawPersonalInfo
    ? {
        ...staticPersonalInfo,
        ...rawPersonalInfo,
        // Escape HTML special characters in name so they display as text (e.g., <Ganesh> shows as &lt;Ganesh&gt;)
        name: rawPersonalInfo.name ? escapeHtmlCharacters(rawPersonalInfo.name) : staticPersonalInfo.name,
        social: {
          ...staticPersonalInfo.social,
          ...(rawPersonalInfo.social || {}),
        },
      }
    : staticPersonalInfo;

  return {
    projects: (apiData.projects as Array<unknown>)?.length ? apiData.projects as PortfolioDataInner['projects'] : staticProjects,
    skillCategories: apiSkillCategories,
    certificates: (apiData.certificates as Array<unknown>)?.length ? apiData.certificates as PortfolioDataInner['certificates'] : staticCertificates,
    services: (apiData.services as Array<unknown>)?.length ? apiData.services as PortfolioDataInner['services'] : staticServices,
    testimonials: (apiData.testimonials as Array<unknown>)?.length ? apiData.testimonials as PortfolioDataInner['testimonials'] : staticTestimonials,
    timeline: (apiData.timeline as Array<unknown>)?.length ? apiData.timeline as PortfolioDataInner['timeline'] : staticTimeline,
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

export function usePortfolioData(): PortfolioData {
  const [data, setData] = useState<PortfolioDataInner>(defaultData);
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
        
        if (!res.ok || cancelled) return;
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

    // Initial fetch
    fetchData();

    refreshRef.current = () => {
      fetchData();
    };

    // Setup polling - refetch every 30 seconds to catch admin updates
    pollIntervalRef.current = setInterval(() => {
      fetchData();
    }, 30000);

    // Setup focus listener - refetch when user returns to tab
    const handleFocus = () => {
      fetchData();
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleFocus);
    }

    return () => {
      cancelled = true;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleFocus);
      }
    };
  }, []);

  const refresh = useCallback(() => {
    refreshRef.current();
  }, []);

  return useMemo(() => ({ ...data, refresh }), [data, refresh]);
}
