import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import ServicesSection from '@/components/portfolio/ServicesSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  return {
    title: `Freelance Services Offered | ${name}`,
    description: `Explore professional freelance services offered by ${name}, including AI integrations, full stack web development, and consultation.`,
    openGraph: {
      title: `Freelance Services Offered | ${name}`,
      description: `Explore professional freelance services offered by ${name}, including AI integrations, full stack web development, and consultation.`,
      type: 'website',
    },
  };
}

export default async function ServicesPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="services" />
        <main className="flex-1 pt-16">
          <ServicesSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
