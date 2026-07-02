import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import ContactSection from '@/components/portfolio/ContactSection';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/contact`;

  return {
    title: `Contact ${name} | Hire a Full Stack AI Developer`,
    description: `Get in touch with ${name} for freelance web development, AI integration projects, startup MVPs, or full-time opportunities. Available for remote work worldwide.`,
    keywords: [
      'Hire Full Stack Developer',
      'Hire AI Developer',
      'Freelance React Developer',
      'Hire Next.js Developer',
      'Contact Ganesh Raut',
      'Remote Developer for Hire',
      'AI Project Consultation',
      'Hire Python Developer',
      'Freelance Developer India',
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `Contact ${name} | Hire a Full Stack AI Developer`,
      description: `Get in touch with ${name} for freelance opportunities, AI project consultation, or coding queries. Available worldwide.`,
      type: 'website',
      url: canonical,
      images: [{ url: `${baseUrl}/ganesharautlogo.png`, width: 1200, height: 630, alt: `Contact ${name}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Contact ${name} | Hire a Full Stack AI Developer`,
      description: `Get in touch for freelance opportunities, AI project consultation, or coding queries.`,
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default function ContactPage() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Contact', item: `${baseUrl}/contact` },
    ],
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ContactSection />
    </div>
  );
}
