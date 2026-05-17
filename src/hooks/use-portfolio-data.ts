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
      ? Array.from(allCategoryNames).map((name) => {
          const skillArr = ((apiData.skillCategories as Record<string, unknown>)?.[name] || []) as Array<{ name: string; level: number; icon: string }>;
          return {
            name,
            icon: categoryIcons[name] || skillArr[0]?.icon || '💻',
            skills: skillArr.map((s) => ({ name: s.name, level: s.level })),
          };
        })
      : staticSkillCategories;


  const rawPersonalInfo = siteConfig?.personalInfo as any;
  const apiPersonalInfo = rawPersonalInfo
    ? {
        ...staticPersonalInfo,
        ...rawPersonalInfo,
        // Strip any accidental HTML tags from name
        name: rawPersonalInfo.name ? stripHtmlTags(rawPersonalInfo.name) : staticPersonalInfo.name,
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

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        const res = await fetch(API.PORTFOLIO_DATA);
        if (!res.ok || cancelled) return;
        const apiData = await res.json();
        if (!cancelled) {
          setData(transformApiData(apiData));
        }
      } catch {
        if (!cancelled) {
          setData((prev) => ({ ...prev, loading: false }));
        }
      }
    }

    fetchData();

    refreshRef.current = () => {
      fetchData();
    };

    return () => { cancelled = true; };
  }, []);

  const refresh = useCallback(() => {
    refreshRef.current();
  }, []);

  return useMemo(() => ({ ...data, refresh }), [data, refresh]);
}
