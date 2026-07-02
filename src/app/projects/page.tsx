import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import ProjectsSection from '@/components/portfolio/ProjectsSection';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/projects`;

  return {
    title: `Projects Portfolio | ${name} — AI & Full Stack`,
    description: `A curated showcase of ${name}'s projects: AI-powered web apps, machine learning solutions, MERN stack applications, and open-source contributions. Built with React, Next.js, Python, and more.`,
    keywords: [
      'Ganesh Raut Projects',
      'AI Projects Portfolio',
      'Full Stack Projects',
      'React Projects',
      'Next.js Projects',
      'Machine Learning Projects',
      'Python Projects',
      'Web App Portfolio',
      'Open Source Projects',
      'MERN Stack Projects',
    ],
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `Projects Portfolio | ${name} — AI & Full Stack Developer`,
      description: `A curated collection of projects that showcase skills in AI, full-stack development, and creative problem-solving.`,
      type: 'website',
      url: canonical,
      images: [{ url: `${baseUrl}/ganesharautlogo.png`, width: 1200, height: 630, alt: `${name} Projects Portfolio` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Projects | ${name}`,
      description: `A curated collection of projects that showcase skills in AI, full-stack development, and creative problem-solving.`,
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default function ProjectsPage() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Projects', item: `${baseUrl}/projects` },
    ],
  };

  return (
    <div className="pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <ProjectsSection />
    </div>
  );
}
