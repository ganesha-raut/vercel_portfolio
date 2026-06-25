import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import CertificatesSection from '@/components/portfolio/CertificatesSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';
  const canonical = `${baseUrl}/certificates`;

  return {
    title: `Certificates`,
    description: `Verified certificates and credentials earned by ${name} in web technologies, AI development, and software engineering.`,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `Certificates & Credentials | ${name}`,
      description: `Verified certificates and credentials earned by ${name} in web technologies, AI development, and software engineering.`,
      type: 'website',
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title: `Certificates & Credentials | ${name}`,
      description: `Verified certificates and credentials earned by ${name} in web technologies, AI development, and software engineering.`,
    },
  };
}

export default async function CertificatesPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="certificates" />
        <main className="flex-1 pt-16">
          <CertificatesSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
