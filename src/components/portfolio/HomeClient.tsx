'use client';

import { useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Navigation from '@/components/portfolio/Navigation';
import HeroSection from '@/components/portfolio/HeroSection';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import ServicesSection from '@/components/portfolio/ServicesSection';
import Footer from '@/components/portfolio/Footer';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';

// Lazy-load below-fold and heavy components to reduce initial JS bundle
const TechStackSlider = dynamic(() => import('@/components/portfolio/TechStackSlider'), {
  loading: () => <div className="h-24" />,
});
const TestimonialsSection = dynamic(() => import('@/components/portfolio/TestimonialsSection'), {
  loading: () => <div className="h-64" />,
});
const AIChatbot = dynamic(() => import('@/components/portfolio/AIChatbot'), {
  ssr: false,
  loading: () => null,
});

export default function HomeClient({ initialData }: { initialData: any }) {
  const router = useRouter();

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'lordthongs' || hash === 'admin') {
        router.push('/admin');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [router]);

  const handleNavigate = useCallback((section: string) => {
    if (section === 'home') {
      router.push('/');
    } else {
      router.push(`/${section}`);
    }
  }, [router]);

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="home" onSectionChange={handleNavigate} />
        <main className="flex-1">
          <HeroSection onNavigate={handleNavigate} />
          <ProjectsSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideFilters={true} />
          <ServicesSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideCta={true} />
          <TechStackSlider />
          <TestimonialsSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
