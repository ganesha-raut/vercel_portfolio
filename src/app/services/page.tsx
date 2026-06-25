import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import ServicesSection from '@/components/portfolio/ServicesSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';
  const canonical = `${baseUrl}/services`;

  return {
    title: `Services`,
    description: `Professional development services tailored to your needs. From concept to deployment, I deliver high-quality solutions.`,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `Services | ${name}`,
      description: `Professional development services tailored to your needs. From concept to deployment, I deliver high-quality solutions.`,
      type: 'website',
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title: `Services | ${name}`,
      description: `Professional development services tailored to your needs. From concept to deployment, I deliver high-quality solutions.`,
    },
  };
}

export default function ServicesPage() {
  return (
    <div className="pt-16">
      <ServicesSection />
    </div>
  );
}
