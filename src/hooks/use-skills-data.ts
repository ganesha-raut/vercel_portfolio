// Hook for Skills Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface SkillsData {
  skills: Array<{
    id: string;
    name: string;
    category: string;
    icon: string;
    level: number;
    order: number;
  }>;
  skillCategories: Record<string, Array<{
    id: string;
    name: string;
    category: string;
    icon: string;
    level: number;
    order: number;
  }>>;
  categoryIcons?: Record<string, string>;
}

export function useSkillsData() {
  const [data, setData] = useState<SkillsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/skills?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch skills data');
      const skillsData = await res.json();
      setData(skillsData);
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
