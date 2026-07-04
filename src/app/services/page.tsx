import { Metadata } from 'next';
import { getCachedServices } from '@/lib/portfolio-fetcher';
import Navigation from '@/components/portfolio/Navigation';
import Footer from '@/components/portfolio/Footer';
import ServicesPageClient from '@/components/portfolio/services-page/ServicesPageClient';

export const dynamic = 'force-dynamic';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

export async function generateMetadata(): Promise<Metadata> {
  const services = await getCachedServices();
  const categories = [...new Set(services.map((s: any) => s.category).filter(Boolean))];
  const canonical = `${BASE_URL}/services`;

  return {
    title: 'Services | Full Stack & AI Development',
    description: `Professional development services: ${categories.slice(0, 3).join(', ')} and more. Enterprise-grade solutions from concept to deployment.`,
    keywords: [
      'Full Stack Services',
      'AI Integration Services',
      'Next.js Development',
      'SaaS Development India',
      'React Developer Services',
      'Automate Business Workflows',
      'Chatbot Integration',
      'E-commerce AI',
      'Ganesh Raut Services',
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: 'Services | Ganesh Raut — Full Stack AI Developer',
      description: 'Premium development services: Web Development, AI/ML Integration, Mobile Apps, and more. Quality-first approach with transparent pricing.',
      type: 'website',
      url: canonical,
      images: [{ url: `${BASE_URL}/og-services.png`, width: 1200, height: 630, alt: 'Ganesh Raut Services' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Services | Ganesh Raut',
      description: 'Premium development services — from concept to deployment.',
      images: [`${BASE_URL}/og-services.png`],
    },
    other: {
      'application/ld+json': JSON.stringify([
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
            { '@type': 'ListItem', position: 2, name: 'Services', item: canonical },
          ],
        },
        ...services.slice(0, 5).map((s: any) => ({
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: s.title,
          description: s.shortDescription || s.description,
          url: `${canonical}/${s.slug}`,
          provider: { '@type': 'Person', name: 'Ganesh Raut', url: BASE_URL },
          ...(s.startingPrice || s.price
            ? { offers: { '@type': 'Offer', price: (s.startingPrice || s.price).replace(/[^0-9]/g, ''), priceCurrency: s.currency || 'USD' } }
            : {}),
        })),
      ]),
    },
  };
}

export default async function ServicesPage() {
  const services = await getCachedServices();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      <Navigation activeSection="" />
      <main className="flex-1">
        <ServicesPageClient initialServices={services as any} />
      </main>
      <Footer />
    </div>
  );
}
