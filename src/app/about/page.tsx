import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import AboutSection from '@/components/portfolio/AboutSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  return {
    title: `About ${name} | Full Stack AI Developer`,
    description: `Learn more about ${name}, his background, career path, achievements, and technology expertise.`,
    openGraph: {
      title: `About ${name} | Full Stack AI Developer`,
      description: `Learn more about ${name}, his background, career path, achievements, and technology expertise.`,
      type: 'website',
    },
  };
}

export default async function AboutPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="about" />
        <main className="flex-1 pt-16">
          <AboutSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
