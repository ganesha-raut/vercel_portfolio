// Hook for About Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface AboutData {
  personalInfo?: {
    name: string;
    title: string;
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
  timeline?: Array<{
    id: string;
    year: string;
    title: string;
    description: string;
    order: number;
  }>;
  aboutFunFacts?: Array<{
    icon: string;
    label: string;
    description: string;
    color: string;
  }>;
  resumeUrl?: string;
  skills?: Array<{
    id: string;
    name: string;
    category: string;
    icon: string;
    level: number;
    order: number;
  }>;
}

export function useAboutData() {
  const [data, setData] = useState<AboutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/about?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch about data');
      const aboutData = await res.json();
      setData(aboutData);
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
