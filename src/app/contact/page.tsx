import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import ContactSection from '@/components/portfolio/ContactSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  return {
    title: `Contact ${name} | Hire a Full Stack AI Developer`,
    description: `Get in touch with ${name} for freelance opportunities, AI project consultation, or coding queries.`,
    openGraph: {
      title: `Contact ${name} | Hire a Full Stack AI Developer`,
      description: `Get in touch with ${name} for freelance opportunities, AI project consultation, or coding queries.`,
      type: 'website',
    },
  };
}

export default async function ContactPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="contact" />
        <main className="flex-1 pt-16">
          <ContactSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
