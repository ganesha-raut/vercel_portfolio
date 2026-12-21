import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/portfolio/ThemeToggle';
import CertificateDetailClient from '@/components/portfolio/CertificateDetailClient';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { certificates as FALLBACK_CERTIFICATES } from '@/lib/portfolio-data';

async function findCertificateBySlug(slug: string) {
  if (process.env.DATABASE_URL) {
    try {
      const c = await (db.certificate as any).findUnique({ where: { slug } });
      if (c) return c;
    } catch {
      // fall through
    }
  }
  return FALLBACK_CERTIFICATES.find(
    (c) => ((c as any).slug || c.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')) === slug
  ) || null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Pre-render dynamic certificate paths during build time
export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) {
    return FALLBACK_CERTIFICATES.map((item) => ({
      slug: (item as any).slug || item.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
    }));
  }
  try {
    const items = await (db.certificate as any).findMany({ select: { slug: true } });
    return (items as any[]).map((item) => ({ slug: item.slug }));
  } catch {
    return [];
  }
}

// Generate dynamic SEO metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const cert = await findCertificateBySlug(slug) as any;

  if (!cert) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
    return {
      title: 'Certificate Not Found | Ganesh Raut Portfolio',
      description: 'The requested certificate was not found.',
      keywords: ['Certificate Not Found', 'Ganesh Raut'],
      alternates: { canonical: `${baseUrl}/certificates` },
      robots: { index: false, follow: false },
      openGraph: {
        title: 'Certificate Not Found',
        description: 'The requested certificate was not found.',
        url: `${baseUrl}/certificates`,
        images: [{ url: `${baseUrl}/ganesharautlogo.png` }],
      },
      twitter: {
        card: 'summary',
        title: 'Certificate Not Found',
        description: 'The requested certificate was not found.',
        images: [`${baseUrl}/ganesharautlogo.png`],
      },
    };
  }

  const seoTitle = cert.seoTitle || `${cert.title} Certification | ${cert.organization} | Ganesh Raut`;
  const description = cert.seoDescription || `Verified ${cert.title} credential issued by ${cert.organization} to Ganesh Raut. View validated skills, core technologies, FAQs, and related portfolio projects.`;
  const keywords = cert.seoKeywords 
    ? cert.seoKeywords.split(',').map((k: string) => k.trim())
    : [cert.title, cert.organization, 'Verified Certification', 'Ganesh Raut Certificate', 'Full Stack AI Developer Credentials', 'Technical Certificate'];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/certificate/${slug}`;
  const safeImage = (cert.image && !cert.image.startsWith('data:')) ? cert.image : `${baseUrl}/ganesharautlogo.png`;

  return {
    title: seoTitle,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `${cert.title} | ${cert.organization} | Ganesh Raut Certificate`,
      description,
      type: 'website',
      url: canonical,
      images: [{ url: safeImage, width: 800, height: 600, alt: cert.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${cert.title} | ${cert.organization} | Ganesh Raut Certificate`,
      description,
      images: [safeImage],
    },
  };
}

export default async function CertificatePage({ params }: PageProps) {
  const { slug } = await params;
  const cert = await findCertificateBySlug(slug) as any;

  if (!cert) {
    notFound();
  }

  const initialData = await getPortfolioData();

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOccupationalCredential',
      'name': cert.title,
      'credentialCategory': 'Certificate',
      'recognizedBy': {
        '@type': 'Organization',
        'name': cert.organization
      },
      'about': {
        '@type': 'Person',
        'name': 'Ganesh Raut'
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
        { '@type': 'ListItem', position: 2, name: 'Certificates', item: `${baseUrl}/certificates` },
        { '@type': 'ListItem', position: 3, name: cert.title, item: `${baseUrl}/certificate/${cert.slug}` }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-violet-500/30 selection:text-white relative overflow-hidden">
        {/* JSON-LD Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
        />

        {/* Header */}
        <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/certificates">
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

