import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import ResumeClient from './ResumeClient';

interface PageProps {
  searchParams: Promise<{ template?: string }>;
}

export const metadata: Metadata = {
  title: 'Interactive Resume | Ganesh Raut Portfolio',
  description: 'Download, print, and explore the professional resume of Ganesh Raut. Select from multiple premium templates.',
  robots: { index: false, follow: true },
};

export default async function ResumePage({ searchParams }: PageProps) {
  const { template = 'modern' } = await searchParams;
  const portfolioData = await getPortfolioData();

  return (
    <ResumeClient 
      initialData={portfolioData} 
      defaultTemplate={template} 
    />
  );
}
