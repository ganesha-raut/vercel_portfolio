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
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/certificates`;

  return {
    title: `Certificates & Credentials | ${name}`,
    description: `Verified certificates and credentials earned by ${name} in web technologies, AI/ML, cloud computing, and software engineering from leading platforms.`,
    keywords: [
      'Ganesh Raut Certificates',
      'Developer Certifications',
      'AI Certification',
      'React Certification',
      'Python Certification',
      'Web Development Certificates',
      'Machine Learning Certificate',
      'Cloud Computing Certification',
      'Software Engineering Credentials',
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `Certificates & Credentials | ${name}`,
      description: `Verified certificates and credentials earned by ${name} in web technologies, AI development, and software engineering.`,
      type: 'website',
      url: canonical,
      images: [{ url: `${baseUrl}/ganesharautlogo.png`, width: 1200, height: 630, alt: `${name} Certificates` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Certificates & Credentials | ${name}`,
      description: `Verified certificates and credentials earned by ${name} in web technologies, AI development, and software engineering.`,
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default async function CertificatesPage() {
  const initialData = await getPortfolioData();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Certificates', item: `${baseUrl}/certificates` },
    ],
  };

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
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
