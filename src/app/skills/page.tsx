import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import SkillsSection from '@/components/portfolio/SkillsSection';
import TechStackSlider from '@/components/portfolio/TechStackSlider';
import CareerBanner from '@/components/portfolio/CareerBanner';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/skills`;

  return {
    title: `Skills & Technical Expertise | ${name}`,
    description: `Explore ${name}'s technical skills: React, Next.js, TypeScript, Python, Machine Learning, Node.js, PostgreSQL, Docker, and more. Expert-level proficiency in Full Stack AI development.`,
    keywords: [
      'Ganesh Raut Skills',
      'React Developer Skills',
      'Next.js Expert',
      'TypeScript',
      'Python Developer',
      'Machine Learning Skills',
      'AI Developer Expertise',
      'Node.js',
      'PostgreSQL',
      'Docker',
      'Full Stack Skills',
      'Tech Stack',
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `Skills & Technical Expertise | ${name}`,
      description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
      type: 'website',
      url: canonical,
      images: [{ url: `${baseUrl}/ganesharautlogo.png`, width: 1200, height: 630, alt: `${name} Technical Skills` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Skills & Expertise | ${name}`,
      description: `Explore the technical skills, frameworks, and programming languages that ${name} specializes in.`,
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default function SkillsPage() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Skills', item: `${baseUrl}/skills` },
    ],
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <SkillsSection />
      <TechStackSlider />
      <CareerBanner />
    </div>
  );
}
