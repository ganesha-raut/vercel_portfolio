// Hook for Certificates Section - fetches fresh data every time
'use client';

import { useState, useEffect, useCallback } from 'react';

export interface CertificatesData extends Array<{
  id: string;
  title: string;
  organization: string;
  issueDate: string;
  image: string;
  verifyUrl?: string;
  skills?: string;
  order: number;
}> {}

export function useCertificatesData() {
  const [data, setData] = useState<CertificatesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const timestamp = Date.now();
      const res = await fetch(`/api/sections/certificates?t=${timestamp}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });

      if (!res.ok) throw new Error('Failed to fetch certificates data');
      const certificatesData = await res.json();
      setData(certificatesData);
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
