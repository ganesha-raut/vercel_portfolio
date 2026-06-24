import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import SkillsSection from '@/components/portfolio/SkillsSection';
import TechStackSlider from '@/components/portfolio/TechStackSlider';
import CareerBanner from '@/components/portfolio/CareerBanner';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  return {
    title: `Skills & Expertise | ${name}`,
    description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
    openGraph: {
      title: `Skills & Expertise | ${name}`,
      description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
      type: 'website',
    },
  };
}

export default async function SkillsPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="skills" />
        <main className="flex-1 pt-16">
          <SkillsSection />
          <TechStackSlider />
          <CareerBanner />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
