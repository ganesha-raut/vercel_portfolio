import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/portfolio/ThemeToggle';
import CertificateDetailClient from '@/components/portfolio/CertificateDetailClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

// Pre-render dynamic certificate paths during build time
export async function generateStaticParams() {
  try {
    const items = await db.certificate.findMany({ select: { id: true } });
    return items.map((item) => ({ id: item.id }));
  } catch (error) {
    console.error('Failed to generate static params for certificates:', error);
    return [];
  }
}

// Generate dynamic SEO metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const cert = await db.certificate.findUnique({ where: { id } });

  if (!cert) {
    return {
      title: 'Certificate Not Found | Ganesha Raut Credentials',
      description: 'The requested Ganesha Raut certificate credential was not found.',
    };
  }

  return {
    title: `${cert.title} | Verified Ganesh Raut Credential`,
    description: `Verified certificate for ${cert.title} issued by ${cert.organization} to Ganesh Raut.`,
    keywords: [cert.title, cert.organization, 'Verified Certification', 'Ganesh Raut Certificate', 'Full Stack AI Developer Credentials'],
    openGraph: {
      title: `${cert.title} | Verified Ganesh Raut Credential`,
      description: `Verified certificate issued by ${cert.organization} for Ganesh Raut.`,
      type: 'website',
      images: [{ url: cert.image || '/favicon.png', width: 800, height: 600, alt: cert.title }],
    },
  };
}

export default async function CertificatePage({ params }: PageProps) {
  const { id } = await params;
  const cert = await db.certificate.findUnique({ where: { id } });

  if (!cert) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-violet-500/30 selection:text-white relative overflow-hidden">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/#certificates">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-border bg-card/40 backdrop-blur-xs text-muted-foreground hover:text-foreground hover:border-violet-500/40 hover:bg-violet-500/5 transition-all gap-2 group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Portfolio</span>
            </Button>
          </Link>
          <span className="text-sm font-bold gradient-text tracking-tight max-w-[200px] sm:max-w-xs md:max-w-md truncate">
            {cert.title}
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Container */}
      <main className="container mx-auto max-w-5xl px-4 pt-24 pb-16">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-violet-500/10 blur-3xl -z-10" />
        <div className="absolute top-1/3 right-1/4 translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl -z-10" />

        {/* Client side interactive layout */}
        <CertificateDetailClient cert={cert} />
      </main>

      {/* footer */}
      <footer className="border-t border-border/50 py-8 bg-muted/5">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Ganesh Raut. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
