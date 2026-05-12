'use client';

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

export default function Home() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <div className="min-h-screen flex flex-col">
        <Navigation />
        <main className="flex-1">
          <HeroSection />
          <AboutSection />
          <TechStackSlider />
          <ProjectsSection />
          <SkillsSection />
          <CareerBanner />
          <ServicesSection />
          <CertificatesSection />
          <TestimonialsSection />
          <ContactSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </ThemeProvider>
  );
}
