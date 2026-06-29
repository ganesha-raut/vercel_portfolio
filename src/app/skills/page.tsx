import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import SkillsSection from '@/components/portfolio/SkillsSection';
import TechStackSlider from '@/components/portfolio/TechStackSlider';
import CareerBanner from '@/components/portfolio/CareerBanner';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';
  const canonical = `${baseUrl}/skills`;

  return {
    title: `Skills & Expertise`,
    description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `Skills & Expertise | ${name}`,
      description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
      type: 'website',
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title: `Skills & Expertise | ${name}`,
      description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
    },
  };
}

export default function SkillsPage() {
  return (
    <div className="pt-16">
      <SkillsSection />
      <TechStackSlider />
      <CareerBanner />
    </div>
  );
}
