'use client';

import { useState, useEffect } from 'react';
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

export interface PortfolioData {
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

const defaultData: PortfolioData = {
  projects: staticProjects,
  skillCategories: staticSkillCategories,
  certificates: staticCertificates,
  services: staticServices,
  testimonials: staticTestimonials,
  timeline: staticTimeline,
  socialLinks: [],
  techStack: staticTechStack,
  personalInfo: staticPersonalInfo,
  stats: staticStats,
  typingTexts: staticTypingTexts,
  aboutFunFacts: [],
  profilePhoto: '',
  resumeUrl: '',
  loading: true,
};

export function usePortfolioData(): PortfolioData {
  const [data, setData] = useState<PortfolioData>(defaultData);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch('/api/portfolio-data');
        if (!res.ok) return;
        const apiData = await res.json();

        // Transform API skill categories to match static format
        const apiSkillCategories =
          apiData.skillCategories && Object.keys(apiData.skillCategories).length
            ? Object.entries(apiData.skillCategories).map(([name, skills]: [string, unknown]) => {
                const skillArr = skills as Array<{ name: string; level: number; icon: string }>;
                return {
                  name,
                  icon: skillArr[0]?.icon || '💻',
                  skills: skillArr.map((s) => ({ name: s.name, level: s.level })),
                };
              })
            : staticSkillCategories;

        // Get personalInfo from siteConfig, merge with static social defaults
        const apiPersonalInfo = apiData.siteConfig?.personalInfo
          ? { ...staticPersonalInfo, ...apiData.siteConfig.personalInfo }
          : staticPersonalInfo;

        setData({
          projects: apiData.projects?.length ? apiData.projects : staticProjects,
          skillCategories: apiSkillCategories,
          certificates: apiData.certificates?.length ? apiData.certificates : staticCertificates,
          services: apiData.services?.length ? apiData.services : staticServices,
          testimonials: apiData.testimonials?.length ? apiData.testimonials : staticTestimonials,
          timeline: apiData.timeline?.length ? apiData.timeline : staticTimeline,
          socialLinks: apiData.socialLinks || [],
          techStack: staticTechStack,
          personalInfo: apiPersonalInfo,
          stats: apiData.siteConfig?.stats?.length ? apiData.siteConfig.stats : staticStats,
          typingTexts: apiData.siteConfig?.typingTexts?.length ? apiData.siteConfig.typingTexts : staticTypingTexts,
          aboutFunFacts: Array.isArray(apiData.siteConfig?.about_fun_facts) ? apiData.siteConfig.about_fun_facts : [],
          profilePhoto: (apiData.siteConfig?.profile_photo as string) || '',
          resumeUrl: (apiData.siteConfig?.resume_url as string) || '',
          loading: false,
        });
      } catch {
        // Keep static data as fallback
        setData((prev) => ({ ...prev, loading: false }));
      }
    }
    fetchData();
  }, []);

  return data;
}
