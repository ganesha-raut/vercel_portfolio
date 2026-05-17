// Hook for Hero Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface HeroData {
  personalInfo?: {
    name: string;
    title: string;
    tagline?: string;
    bio?: string;
    email?: string;
    phone?: string;
    location?: string;
    status?: string;
    availability?: string;
    social?: {
      github?: string;
      linkedin?: string;
      twitter?: string;
      portfolio?: string;
    };
  };
  typingTexts?: string[];
  stats?: Array<{ label: string; value: number; suffix: string }>;
  profilePhoto?: string;
  socialLinks?: Array<{ id: string; platform: string; url: string; icon: string; visible: boolean; order: number }>;
}

export function useHeroData() {
  const [data, setData] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/hero?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch hero data');
      const heroData = await res.json();
      setData(heroData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refresh: fetchData };
}
