import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCachedServiceBySlug, getCachedServices, getCachedProjects } from '@/lib/portfolio-fetcher';
import Navigation from '@/components/portfolio/Navigation';
import Footer from '@/components/portfolio/Footer';
import ServiceDetailClient from './ServiceDetailClient';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

export async function generateStaticParams() {
  try {
    const services = await getCachedServices();
    return (services as any[]).map((s: any) => ({ slug: s.slug }));
  } catch {
    return [];
  }
}

function getServiceSchemas(s: any, canonical: string) {
  const description = s.seoDescription || s.shortDescription || s.description || '';
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${BASE_URL}/services` },
        { '@type': 'ListItem', position: 3, name: s.title, item: canonical },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.title,
      description,
      url: canonical,
      provider: {
        '@type': 'Person',
        name: 'Ganesh Raut',
        url: BASE_URL,
        jobTitle: 'Full Stack AI Developer',
      },
      ...(s.startingPrice || s.price
        ? { offers: { '@type': 'Offer', price: (s.startingPrice || s.price).replace(/[^0-9.]/g, ''), priceCurrency: s.currency || 'USD' } }
        : {}),
      ...(s.features?.length
        ? { hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Features', itemListElement: s.features.slice(0, 5).map((f: any) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: typeof f === 'string' ? f : f.title } })) } }
        : {}),
    },
    ...(s.faqs?.length ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: s.faqs.map((faq: any) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    }] : []),
    ...(s.seoJsonLd && Object.keys(s.seoJsonLd).length ? [s.seoJsonLd] : []),
  ];
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  const service = await getCachedServiceBySlug(slug);

  if (!service) {
    return {
      title: 'Service Not Found | Ganesh Raut Portfolio',
      description: 'The requested development service was not found or has been archived.',
      keywords: ['Service Not Found', 'Ganesh Raut'],
      alternates: { canonical: `${BASE_URL}/services` },
      robots: { index: false, follow: false },
      openGraph: {
        title: 'Service Not Found',
        description: 'The requested development service was not found.',
        url: `${BASE_URL}/services`,
        images: [{ url: `${BASE_URL}/ganesharautlogo.png` }],
      },
      twitter: {
        card: 'summary',
        title: 'Service Not Found',
        description: 'The requested development service was not found.',
        images: [`${BASE_URL}/ganesharautlogo.png`],
      },
    };
  }

  const s = service as any;
  const canonical = s.seoCanonical || `${BASE_URL}/services/${s.slug}`;
  const title = s.seoTitle || `${s.title} | Ganesh Raut`;
  const description = s.seoDescription || s.shortDescription || s.description || '';
  const ogImage = s.seoOgImage || s.featuredImage || s.posterImage;
  const keywords = s.seoKeywords ? s.seoKeywords.split(',').map((k: string) => k.trim()) : [];

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    robots: {
      index: !s.seoRobots?.includes('noindex'),
      follow: !s.seoRobots?.includes('nofollow'),
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonical,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: s.title }] : [],
    },
    twitter: {
      card: (s.seoTwitterCard || 'summary_large_image') as any,
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default async function ServiceDetailPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;

  // Fetch in parallel
  const [service, allServices, allProjects] = await Promise.all([
    getCachedServiceBySlug(slug),
    getCachedServices(),
    getCachedProjects(),
  ]);

  if (!service) {
    notFound();
  }

  const s = service as any;

  // Resolve related projects by ID
  const relatedProjectDetails = (s.relatedProjects || []).map((id: string) =>
    (allProjects as any[]).find(p => p.id === id)
  ).filter(Boolean);

  const enrichedService = {
    ...s,
    relatedProjectDetails,
    allServices: allServices as any[],
  };

  const canonical = s.seoCanonical || `${BASE_URL}/services/${s.slug}`;
  const schemas = getServiceSchemas(s, canonical);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Inject Structured Data directly as a script tag */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />
      <Navigation activeSection="" />
      <main className="flex-1 pt-16">
        <ServiceDetailClient service={enrichedService as any} />
      </main>
      <Footer />
    </div>
  );
}
