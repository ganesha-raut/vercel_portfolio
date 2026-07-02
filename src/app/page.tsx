import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import HomeClient from '@/components/portfolio/HomeClient';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const tagline = info?.title || 'Full Stack AI Developer';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  return {
    title: `${name} | Full Stack AI Developer — React, Next.js & Python`,
    description: `${name} is a Full Stack AI Developer specializing in React, Next.js, TypeScript, Python, and Machine Learning. Building intelligent web apps and AI-powered solutions. Available for freelance & remote work.`,
    keywords: [
      'Ganesh Raut',
      'Full Stack AI Developer',
      'React Developer India',
      'Next.js Developer',
      'TypeScript Developer',
      'Python AI Developer',
      'Machine Learning Engineer',
      'Freelance Full Stack Developer',
      'AI Web App Developer',
      'MERN Stack Developer',
      'Remote Developer',
      'ChatGPT API Integration',
      'LLM Developer',
      'Portfolio',
    ],
    alternates: {
      canonical: baseUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: `${name} | Full Stack AI Developer`,
      description: `Building the Future with AI & Code. Expert in React, Next.js, Python, Machine Learning, and Full Stack Development. Available for freelance & remote work.`,
      type: 'website',
      url: baseUrl,
      siteName: 'Ganesh Raut Portfolio',
      locale: 'en_US',
      images: [
        {
          url: `${baseUrl}/ganesharautlogo.png`,
          width: 1200,
          height: 630,
          alt: `${name} — Full Stack AI Developer`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} | Full Stack AI Developer`,
      description: `Building the Future with AI & Code. Expert in React, Next.js, Python, Machine Learning, and Full Stack Development.`,
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default function HomePage() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  // Homepage BreadcrumbList (helps Google understand site structure)
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <HomeClient />
    </>
  );
}
