// Hook for Projects Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ProjectsData extends Array<{
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  images?: string[];
  techStack?: string[];
  features?: string[];
  githubUrl?: string;
  liveUrl?: string;
  readme?: string;
  views: number;
  likes: number;
  featured: boolean;
  order: number;
}> {}

export function useProjectsData() {
  const [data, setData] = useState<ProjectsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/projects?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch projects data');
      const projectsData = await res.json();
      setData(projectsData);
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
