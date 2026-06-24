import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import Footer from '@/components/portfolio/Footer';
import AIChatbot from '@/components/portfolio/AIChatbot';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getPortfolioData();
  const info = data?.siteConfig?.personalInfo as any;
  const name = info?.name || 'Ganesh Raut';
  return {
    title: `Projects Portfolio | ${name}`,
    description: `Explore freelance and enterprise projects built by ${name}, featuring AI agents, web apps, and machine learning models.`,
    openGraph: {
      title: `Projects Portfolio | ${name}`,
      description: `Explore freelance and enterprise projects built by ${name}, featuring AI agents, web apps, and machine learning models.`,
      type: 'website',
    },
  };
}

export default async function ProjectsPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col">
        <Navigation activeSection="projects" />
        <main className="flex-1 pt-16">
          <ProjectsSection />
        </main>
        <Footer />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}
