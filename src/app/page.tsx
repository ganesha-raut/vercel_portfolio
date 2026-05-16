'use client';

import { useState, useEffect } from 'react';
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

export default function Home() {
  const [activeSection, setActiveSection] = useState('hero');

  // Listen for hash changes (e.g., browser back/forward) and set initial section
  useEffect(() => {
    // Set initial section from hash on mount (client-only)
    const initialHash = window.location.hash.replace('#', '') || 'hero';
    setActiveSection(initialHash);

    const handleHashChange = () => {
      const newHash = window.location.hash.replace('#', '') || 'hero';
      setActiveSection(newHash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Handle project detail view
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleNavigate = (section: string) => {
    if (section.startsWith('project-')) {
      setSelectedProjectId(section.replace('project-', ''));
      setActiveSection('project-detail');
      window.location.hash = 'project-detail';
    } else {
      setSelectedProjectId(null);
      setActiveSection(section);
      window.location.hash = section;
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'hero':
        return <HeroSection onNavigate={handleNavigate} />;
      case 'about':
        return <AboutSection />;
      case 'projects':
        return <ProjectsSection onNavigate={handleNavigate} />;
      case 'project-detail':
        return selectedProjectId ? (
          <ProjectDetail projectId={selectedProjectId} onBack={() => handleNavigate('projects')} />
        ) : null;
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
      case 'admin':
        return <AdminDashboard />;
      default:
        return <HeroSection onNavigate={handleNavigate} />;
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
