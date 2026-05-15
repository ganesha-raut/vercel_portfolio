'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { ThemeProvider } from 'next-themes';
import { AnimatePresence, motion } from 'framer-motion';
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

// Dynamic import for the massive AdminDashboard (93KB) to reduce initial bundle
const AdminDashboard = dynamic(
  () => import('@/components/portfolio/AdminDashboard'),
  { ssr: false, loading: () => <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500" /></div> }
);

// Dynamic import for ProjectDetail (heavy component)
const ProjectDetail = dynamic(
  () => import('@/components/portfolio/ProjectDetail'),
  { ssr: false, loading: () => <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500" /></div> }
);

const sectionFadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.35, ease: 'easeOut' },
};

export default function Home() {
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.hash.replace('#', '') || 'hero';
    }
    return 'hero';
  });

  // Listen for hash changes (e.g., browser back/forward)
  useEffect(() => {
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
    } else {
      setSelectedProjectId(null);
      setActiveSection(section);
    }
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <PortfolioProvider>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection={activeSection} onSectionChange={handleNavigate} />
        <main className="flex-1">
          <AnimatePresence mode="wait">
            {activeSection === 'hero' && (
              <motion.div key="hero" {...sectionFadeIn}>
                <HeroSection onNavigate={handleNavigate} />
              </motion.div>
            )}
            {activeSection === 'about' && (
              <motion.div key="about" {...sectionFadeIn}>
                <AboutSection />
              </motion.div>
            )}
            {activeSection === 'projects' && (
              <motion.div key="projects" {...sectionFadeIn}>
                <ProjectsSection onNavigate={handleNavigate} />
              </motion.div>
            )}
            {activeSection === 'project-detail' && selectedProjectId && (
              <motion.div key="project-detail" {...sectionFadeIn}>
                <ProjectDetail projectId={selectedProjectId} onBack={() => handleNavigate('projects')} />
              </motion.div>
            )}
            {activeSection === 'skills' && (
              <motion.div key="skills" {...sectionFadeIn}>
                <SkillsSection />
                <TechStackSlider />
                <CareerBanner onNavigate={handleNavigate} />
              </motion.div>
            )}
            {activeSection === 'services' && (
              <motion.div key="services" {...sectionFadeIn}>
                <ServicesSection onNavigate={handleNavigate} />
              </motion.div>
            )}
            {activeSection === 'certificates' && (
              <motion.div key="certificates" {...sectionFadeIn}>
                <CertificatesSection />
              </motion.div>
            )}
            {activeSection === 'contact' && (
              <motion.div key="contact" {...sectionFadeIn}>
                <ContactSection />
              </motion.div>
            )}
            {activeSection === 'admin' && (
              <motion.div key="admin" {...sectionFadeIn}>
                <AdminDashboard />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
        <Footer />
        <AIChatbot />
      </div>
      </PortfolioProvider>
    </ThemeProvider>
  );
}
