// Hook for Footer Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface FooterData {
  personalInfo?: {
    name: string;
    title?: string;
    email?: string;
    phone?: string;
    location?: string;
    social?: {
      github?: string;
      linkedin?: string;
      twitter?: string;
      portfolio?: string;
    };
  };
  socialLinks?: Array<{
    id: string;
    platform: string;
    url: string;
    icon: string;
    visible: boolean;
    order: number;
  }>;
  contactInfo?: {
    email?: string;
    phone?: string;
    location?: string;
  };
}

export function useFooterData() {
  const [data, setData] = useState<FooterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/footer?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch footer data');
      const footerData = await res.json();
      setData(footerData);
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
