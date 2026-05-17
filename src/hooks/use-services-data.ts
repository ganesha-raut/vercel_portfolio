// Hook for Services Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ServicesData extends Array<{
  id: string;
  title: string;
  description: string;
  icon: string;
  price: string;
  features?: string[];
  popular: boolean;
  order: number;
  posterImage?: string;
}> {}

export function useServicesData() {
  const [data, setData] = useState<ServicesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/services?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch services data');
      const servicesData = await res.json();
      setData(servicesData);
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
