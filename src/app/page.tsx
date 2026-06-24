import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import HomeClient from '@/components/portfolio/HomeClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  const description = info?.title || 'Full Stack AI Developer Portfolio';

  return {
    title: `${name} | Portfolio`,
    description,
    openGraph: {
      title: `${name} | Portfolio`,
      description,
      type: 'website',
    },
  };
}

export default async function HomePage() {
  const initialData = await getPortfolioData();
  
  return <HomeClient initialData={initialData} />;
}
