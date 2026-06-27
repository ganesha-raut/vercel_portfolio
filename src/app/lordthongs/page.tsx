import { Metadata } from 'next';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import Navigation from '@/components/portfolio/Navigation';
import Footer from '@/components/portfolio/Footer';
import AdminWrapper from '@/components/portfolio/AdminWrapper';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Admin Control Center | Ganesh Raut Portfolio',
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage() {
  const initialData = await getPortfolioData();

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen flex flex-col bg-background text-foreground">
        <Navigation activeSection="lordthongs" />
        <main className="flex-1 pt-16">
          <AdminWrapper />
        </main>
        <Footer />
      </div>
    </PortfolioProvider>
  );
}
