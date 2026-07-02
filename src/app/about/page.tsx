import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import AboutSection from '@/components/portfolio/AboutSection';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/about`;

  return {
    title: `About ${name} — Full Stack AI Developer`,
    description: `Learn about ${name} — his journey from software engineering to AI development, career background, technical expertise, and personal values.`,
    keywords: [
      'About Ganesh Raut',
      'Full Stack AI Developer India',
      'Software Engineer Portfolio',
      'React Developer',
      'Next.js Developer',
      'Python Developer',
      'AI Engineer',
      'Freelance Developer India',
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `About ${name} | Full Stack AI Developer`,
      description: `Learn more about ${name}, his background, career path, achievements, and technology expertise.`,
      type: 'website',
      url: canonical,
      images: [{ url: `${baseUrl}/ganesharautlogo.png`, width: 1200, height: 630, alt: `${name} — Full Stack AI Developer` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `About ${name} | Full Stack AI Developer`,
      description: `Learn more about ${name}, his background, career path, achievements, and technology expertise.`,
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default function AboutPage() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'About', item: `${baseUrl}/about` },
    ],
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <AboutSection />
    </div>
  );
}
