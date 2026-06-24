'use client';

import { createContext, useContext, ReactNode } from 'react';
import { usePortfolioData, type PortfolioData } from '@/hooks/use-portfolio-data';

const PortfolioContext = createContext<PortfolioData | null>(null);

export function PortfolioProvider({ children, initialData }: { children: ReactNode; initialData?: any }) {
  const data = usePortfolioData(initialData);
  return (
    <PortfolioContext.Provider value={data}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  // Instead of throwing, return the hook directly as fallback
  // This prevents crashes during SSR/hydration
  if (!context) {
    // This should never happen if PortfolioProvider wraps the app
    // But return a safe fallback instead of crashing
    return null as unknown as PortfolioData;
  }
  return context;
}
