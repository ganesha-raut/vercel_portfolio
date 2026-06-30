'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Navigation from '@/components/portfolio/Navigation';
import Footer from '@/components/portfolio/Footer';
import dynamic from 'next/dynamic';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';

// Lazy-load AIChatbot client-side only
const AIChatbot = dynamic(() => import('@/components/portfolio/AIChatbot'), {
  ssr: false,
  loading: () => null,
});

export default function LayoutWrapper({
  children,
  initialData,
}: {
  children: React.ReactNode;
  initialData: any;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/lordthongs');
  const isDetailPage =
    pathname.startsWith('/project/') ||
    pathname.startsWith('/services/') ||
    pathname.startsWith('/service/') ||
    pathname.startsWith('/certificate/');

  const [loadChatbot, setLoadChatbot] = useState(false);

  useEffect(() => {
    const triggerLoad = () => {
      setLoadChatbot(true);
      cleanup();
    };

    const cleanup = () => {
      window.removeEventListener('scroll', triggerLoad);
      window.removeEventListener('mousemove', triggerLoad);
      window.removeEventListener('touchstart', triggerLoad);
    };

    window.addEventListener('scroll', triggerLoad, { passive: true });
    window.addEventListener('mousemove', triggerLoad, { passive: true });
    window.addEventListener('touchstart', triggerLoad, { passive: true });

    // Fallback load after 4 seconds to be safe
    const timeout = setTimeout(triggerLoad, 4000);

    return () => {
      cleanup();
      clearTimeout(timeout);
    };
  }, []);

  // For admin routes, bypass global navbar/footer/chatbot
  if (isAdminRoute) {
    return <PortfolioProvider initialData={initialData}>{children}</PortfolioProvider>;
  }

  // Determine active section based on current route path
  let activeSection = 'home';
  if (pathname === '/about') activeSection = 'about';
  else if (pathname === '/projects') activeSection = 'projects';
  else if (pathname === '/services') activeSection = 'services';
  else if (pathname === '/skills') activeSection = 'skills';
  else if (pathname === '/contact') activeSection = 'contact';
  else if (pathname === '/privacy') activeSection = 'privacy';
  else if (pathname === '/terms') activeSection = 'terms';
  else if (pathname.startsWith('/blog')) activeSection = 'blog';
  else if (pathname.startsWith('/project/')) activeSection = 'project-detail';
  else if (pathname.startsWith('/services/')) activeSection = 'service-detail';
  else if (pathname.startsWith('/service/')) activeSection = 'service-detail';
  else if (pathname.startsWith('/certificate/')) activeSection = 'certificate-detail';

  // Detail pages render their own back-nav headers locally
  if (isDetailPage) {
    return (
      <PortfolioProvider initialData={initialData}>
        {children}
        {loadChatbot && <AIChatbot />}
      </PortfolioProvider>
    );
  }

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection={activeSection} />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        {loadChatbot && <AIChatbot />}
      </div>
    </PortfolioProvider>
  );
}
