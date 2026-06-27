'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import HeroSection from '@/components/portfolio/HeroSection';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import ServicesSection from '@/components/portfolio/ServicesSection';

// Lazy-load below-fold and heavy components to reduce initial JS bundle
const TechStackSlider = dynamic(() => import('@/components/portfolio/TechStackSlider'), {
  loading: () => <div className="h-24" />,
});
const TestimonialsSection = dynamic(() => import('@/components/portfolio/TestimonialsSection'), {
  loading: () => <div className="h-64" />,
});

export default function HomeClient() {
  const router = useRouter();

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'lordthongs' || hash === 'admin') {
        router.push('/lordthongs');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [router]);

  return (
    <>
      <HeroSection />
      <ProjectsSection limit={3} hideHeader={false} hideFilters={true} />
      <ServicesSection limit={3} hideHeader={false} hideCta={true} />
      <TechStackSlider />
      <TestimonialsSection />
    </>
  );
}
