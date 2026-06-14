'use client';

import { useState, useCallback, useEffect } from 'react';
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
import dynamic from 'next/dynamic';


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

function useHashSection() {
  const [hash, setHash] = useState('home');

  useEffect(() => {
    // Initial read after hydration
    setHash(window.location.hash.replace('#', '') || 'home');

    const handleHashChange = () => {
      setHash(window.location.hash.replace('#', '') || 'home');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return hash;
}

export default function Home() {
  // Read hash from URL using useSyncExternalStore (hydration-safe)
  const hashSection = useHashSection();

  // Track selected project for project-detail view
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Sync selectedProjectId with deep-linked hash project/id
  useEffect(() => {
    if (hashSection.startsWith('project/')) {
      const projectId = hashSection.slice('project/'.length);
      if (projectId) {
        setSelectedProjectId(projectId);
      }
    }
  }, [hashSection]);

  const handleNavigate = useCallback((section: string) => {
    if (section.startsWith('project-')) {
      const projectId = section.replace('project-', '');
      setSelectedProjectId(projectId);
      window.location.hash = `project/${projectId}`;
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
    : hashSection === 'project-detail' || hashSection.startsWith('project/')
    ? 'project-detail'
    : hashSection;

  const isValidSection = ['home', 'about', 'projects', 'skills', 'services', 'certificates', 'contact', 'project-detail', 'lordthongs'].includes(activeSection);
  const displaySection = isValidSection ? activeSection : 'home';

  return (
    <PortfolioProvider>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection={displaySection} onSectionChange={handleNavigate} selectedProjectId={selectedProjectId} />
        <main className="flex-1">
          {/* Core SPA sections pre-rendered and persistent in DOM for 0ms transitions */}
          <div className={displaySection === 'home' ? 'block' : 'hidden'}>
            <HeroSection onNavigate={handleNavigate} />
            <ProjectsSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideFilters={true} />
            <ServicesSection onNavigate={handleNavigate} limit={3} hideHeader={false} hideCta={true} />
            <TechStackSlider />
            <TestimonialsSection />
          </div>

          <div className={displaySection === 'about' ? 'block' : 'hidden'}>
            <AboutSection />
          </div>

          <div className={displaySection === 'projects' ? 'block' : 'hidden'}>
            <ProjectsSection onNavigate={handleNavigate} />
          </div>

          <div className={displaySection === 'skills' ? 'block' : 'hidden'}>
            {displaySection === 'skills' && <SkillsSection />}
            <TechStackSlider />
            <CareerBanner onNavigate={handleNavigate} />
          </div>

          <div className={displaySection === 'services' ? 'block' : 'hidden'}>
            <ServicesSection onNavigate={handleNavigate} />
          </div>

          <div className={displaySection === 'certificates' ? 'block' : 'hidden'}>
            <CertificatesSection />
          </div>

          <div className={displaySection === 'contact' ? 'block' : 'hidden'}>
            <ContactSection />
          </div>

          {/* Conditional Detail / Admin Views to preserve code-splitting & dynamic logic */}
          {displaySection === 'project-detail' && selectedProjectId && (
            <ProjectDetail projectId={selectedProjectId} onBack={() => handleNavigate('projects')} />
          )}

          {displaySection === 'lordthongs' && <AdminDashboard />}
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
