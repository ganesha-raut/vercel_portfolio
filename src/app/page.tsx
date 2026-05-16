'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { ThemeProvider } from 'next-themes';
import Navigation from '@/components/portfolio/Navigation';
import HeroSection from '@/components/portfolio/HeroSection';
import AboutSection from '@/components/portfolio/AboutSection';
import TechStackSlider from '@/components/portfolio/TechStackSlider';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import SkillsSection from '@/components/portfolio/SkillsSection';
import ServicesSection from '@/components/portfolio/ServicesSection';
import CareerBanner from '@/components/portfolio/CareerBanner';
import CertificatesSection from '@/components/portfolio/CertificatesSection';
import TestimonialsSection from '@/components/portfolio/TestimonialsSection';
import ContactSection from '@/components/portfolio/ContactSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';

// Dynamic import for the massive AdminDashboard to reduce initial bundle
const AdminDashboard = dynamic(
  () => import('@/components/portfolio/AdminDashboard'),
  { ssr: false, loading: () => <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500" /></div> }
);

// Dynamic import for ProjectDetail (heavy component)
const ProjectDetail = dynamic(
  () => import('@/components/portfolio/ProjectDetail'),
  { ssr: false, loading: () => <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500" /></div> }
);

// Use useSyncExternalStore to read the hash safely without hydration mismatch
function useHashSection() {
  const subscribe = useCallback((callback: () => void) => {
    window.addEventListener('hashchange', callback);
    return () => window.removeEventListener('hashchange', callback);
  }, []);

  const getSnapshot = useCallback(() => {
    return window.location.hash.replace('#', '') || 'home';
  }, []);

  const getServerSnapshot = useCallback(() => {
    return 'home'; // Always 'home' on server for consistent SSR
  }, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export default function Home() {
  // Read hash from URL using useSyncExternalStore (hydration-safe)
  const hashSection = useHashSection();

  // Track selected project for project-detail view
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleNavigate = useCallback((section: string) => {
    if (section.startsWith('project-')) {
      setSelectedProjectId(section.replace('project-', ''));
      window.location.hash = 'project-detail';
    } else {
      setSelectedProjectId(null);
      window.location.hash = section;
    }
    // Jump to top instantly when switching sections
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  // Use hash section directly - no need for separate state
  // Map 'google-authentication-code' to lordthongs section
  const activeSection = hashSection === 'google-authentication-code' || hashSection === 'lordthongs'
    ? 'lordthongs'
    : hashSection === 'project-detail'
    ? 'project-detail'
    : hashSection;

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return (
          <>
            <HeroSection onNavigate={handleNavigate} />
            <ProjectsSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideFilters={true} />
            <ServicesSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideCta={true} />
            <TechStackSlider />
            <TestimonialsSection />
          </>
        );
      case 'about':
        return <AboutSection />;
      case 'projects':
        return <ProjectsSection onNavigate={handleNavigate} />;
      case 'project-detail':
        return selectedProjectId ? (
          <ProjectDetail projectId={selectedProjectId} onBack={() => handleNavigate('projects')} />
        ) : <ProjectsSection onNavigate={handleNavigate} />;
      case 'skills':
        return (
          <>
            <SkillsSection />
            <TechStackSlider />
            <CareerBanner onNavigate={handleNavigate} />
          </>
        );
      case 'services':
        return <ServicesSection onNavigate={handleNavigate} />;
      case 'certificates':
        return <CertificatesSection />;
      case 'contact':
        return <ContactSection />;
      case 'lordthongs':
        return <AdminDashboard />;
      default:
        return (
          <>
            <HeroSection onNavigate={handleNavigate} />
            <ProjectsSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideFilters={true} />
            <ServicesSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideCta={true} />
            <TechStackSlider />
            <TestimonialsSection />
          </>
        );
    }
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <PortfolioProvider>
        <div className="min-h-screen flex flex-col">
          <Navigation activeSection={activeSection} onSectionChange={handleNavigate} />
          <main className="flex-1">
            {renderSection()}
          </main>
          <Footer />
          <AIChatbot />
        </div>
      </PortfolioProvider>
    </ThemeProvider>
  );
}
