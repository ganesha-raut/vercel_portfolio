import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import ContactSection from '@/components/portfolio/ContactSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';
  const canonical = `${baseUrl}/contact`;

  return {
    title: `Contact`,
    description: `Get in touch with ${name} for freelance opportunities, AI project consultation, or coding queries.`,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `Contact ${name} | Hire a Full Stack AI Developer`,
      description: `Get in touch with ${name} for freelance opportunities, AI project consultation, or coding queries.`,
      type: 'website',
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title: `Contact ${name} | Hire a Full Stack AI Developer`,
      description: `Get in touch with ${name} for freelance opportunities, AI project consultation, or coding queries.`,
    },
  };
}

export default function ContactPage() {
  return (
    <div className="pt-16">
      <ContactSection />
    </div>
  );
}
