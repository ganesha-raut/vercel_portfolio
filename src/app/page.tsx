import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import HomeClient from '@/components/portfolio/HomeClient';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const description = info?.title || 'Full Stack AI Developer Portfolio';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';

  return {
    title: `${name} | Portfolio`,
    description,
    keywords: ["Full Stack Developer", "AI Developer", "React", "Next.js", "TypeScript", "Python", "Machine Learning", "Portfolio", "Web Development"],
    alternates: {
      canonical: baseUrl,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `${name} | Portfolio`,
      description,
      type: 'website',
      url: baseUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${name} | Portfolio`,
      description,
    },
  };
}

export default function HomePage() {
  return <HomeClient />;
}
