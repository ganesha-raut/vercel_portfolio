import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { db } from '@/lib/db';
import { ArrowLeft, CheckCircle, Flame, Mail, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/portfolio/ThemeToggle';
import BookServiceButton from '@/components/portfolio/BookServiceButton';
import { getPortfolioData } from '@/lib/portfolio-fetcher';

interface PageProps {
  params: Promise<{ slug: string }>;
}

function safeJsonParse<T>(jsonString: string, defaultValue: T): T {
  if (!jsonString) return defaultValue;
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return defaultValue;
  }
}

// Pre-render dynamic service paths during build time
export async function generateStaticParams() {
  try {
    const items = await db.service.findMany({ select: { slug: true } });
    return items.map((item) => ({ slug: item.slug }));
  } catch (error) {
    console.error('Failed to generate static params for services:', error);
    return [];
  }
}

// Generate dynamic SEO metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await db.service.findUnique({ where: { slug } });

  if (!service) {
    return {
      title: 'Service Not Found',
      description: 'The requested freelance service was not found.',
    };
  }

  const title = service.seoTitle || service.title;
  const description = service.seoDescription || service.description;
  const keywords = service.seoKeywords 
    ? service.seoKeywords.split(',').map((k) => k.trim())
    : [service.title, 'Freelance Developer', 'AI Development', 'Ganesh Raut Service', 'Smart Web Apps'];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganeshraut.vercel.app';
  const canonical = `${baseUrl}/service/${slug}`;

  return {
    title,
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
      title: `${title} | Ganesh Raut Service`,
      description,
      type: 'website',
      url: canonical,
      images: [{ url: service.posterImage || '/favicon.png', width: 800, height: 600, alt: service.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Ganesh Raut Service`,
      description,
      images: [service.posterImage || '/favicon.png'],
    },
  };
}

export default async function ServicePage({ params }: PageProps) {
  const { slug } = await params;
  const service = await db.service.findUnique({ where: { slug } });

  if (!service) {
    notFound();
  }

  const initialData = await getPortfolioData();
  const features = safeJsonParse<string[]>(service.features, []);
  const hasPoster = !!service.posterImage;
  const hasIcon = !!service.icon && !hasPoster;

  // Add JSON-LD Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    'name': service.title,
    'description': service.description,
    'provider': {
      '@type': 'Person',
      'name': 'Ganesh Raut',
      'jobTitle': 'Full Stack AI Developer',
      'url': 'https://ganeshraut.vercel.app'
    },
    'offers': {
      '@type': 'Offer',
      'price': service.price ? service.price.replace(/[^0-9.]/g, '') : '0.00',
      'priceCurrency': 'USD'
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-violet-500/30 selection:text-white">
        {/* JSON-LD Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {/* Header containing ONLY Back Button, Title, and ThemeToggle */}
        <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <Link href="/#services">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full border-border bg-card/40 backdrop-blur-xs text-muted-foreground hover:text-foreground hover:border-violet-500/40 hover:bg-violet-500/5 transition-all gap-2 group"
              >
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                <span>Back to Services</span>
              </Button>
            </Link>
            <span className="text-sm font-bold gradient-text tracking-tight max-w-[200px] sm:max-w-xs md:max-w-md truncate">
              {service.title}
            </span>
            <ThemeToggle />
          </div>
        </header>

        {/* Hero Poster / Intro */}
        <main className="container mx-auto max-w-4xl px-4 pt-28 pb-16">
          {/* Billboard Container – 2-column responsive layout */}
          <div className="glass-card rounded-2xl overflow-hidden border border-violet-500/15 mb-8 relative bg-gradient-to-br from-violet-950/20 via-background to-cyan-950/10">
            {/* Ambient glow accent */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 via-transparent to-cyan-500/5 pointer-events-none" />

            <div className="relative flex flex-col md:flex-row gap-0 items-stretch">
              {/* Left: Info Panel */}
              <div className="flex-1 p-6 md:p-10">
                {/* Popular / price badges */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {service.popular && (
                    <Badge className="bg-gradient-to-r from-violet-600 to-pink-500 text-white border-0 shadow-md">
                      <Flame className="size-3 mr-1 fill-current animate-pulse" />
                      Popular Choice
                    </Badge>
                  )}
                  {service.price && (
                    <Badge variant="outline" className="border-cyan-500/30 text-cyan-400 bg-cyan-950/10">
                      Starting at {service.price}
                    </Badge>
                  )}
                </div>

                {/* Gradient Title */}
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight gradient-text mb-4 flex items-center gap-3">
                  {service.icon && <span className="text-3xl sm:text-4xl select-none">{service.icon}</span>}
                  <span>{service.title}</span>
                </h1>
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-6">
                  {service.description}
                </p>

                {/* CTA Actions */}
                <div className="flex flex-wrap gap-4 pt-4 border-t border-border/50">
                  <BookServiceButton
                    serviceId={service.id}
                    serviceName={service.title}
                    label="Book Ganesh"
                    icon={<Mail className="size-4 mr-2" />}
                    className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25 cursor-pointer"
                  />
                  <Link href="/#projects">
                    <Button variant="outline" className="gap-2 border-border hover:border-violet-500/50 hover:text-violet-400">
                      View Portfolio
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Right: Visual Showcase Panel */}
              {(hasPoster || hasIcon) && (
                <div className="md:w-72 flex items-center justify-center bg-gradient-to-b from-violet-950/10 to-transparent border-t md:border-t-0 md:border-l border-border/30 p-6">
                  {hasPoster ? (
                    /* Poster Image Showcase (contain layout to prevent cropping) */
                    <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-border/50 shadow-2xl shadow-violet-500/10 group relative bg-black/10 flex items-center justify-center">
                      <Image
                        src={service.posterImage!}
                        alt={service.title}
                        fill
                        className="object-contain group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 300px"
                      />
                      {/* Overlay shimmer */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10" />
                    </div>
                  ) : (
                    /* Icon Orb Showcase */
                    <div className="relative flex flex-col items-center gap-4">
                      {/* Outer glow ring */}
                      <div className="absolute w-44 h-44 rounded-full bg-violet-500/10 blur-2xl animate-pulse" />
                      {/* Orb */}
                      <div className="relative w-36 h-36 rounded-full bg-gradient-to-br from-violet-900/60 to-cyan-900/30 border border-violet-500/30 flex items-center justify-center shadow-xl shadow-violet-500/20 group">
                        {/* Rotating ring decoration */}
                        <div className="absolute inset-0 rounded-full border border-violet-500/20 animate-spin" style={{ animationDuration: '8s' }} />
                        <span className="text-6xl select-none drop-shadow-[0_0_20px_rgba(139,92,246,0.8)] group-hover:scale-110 transition-transform duration-300">
                          {service.icon}
                        </span>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground font-medium">{service.title}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Highlights and Service features breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
            <div className="md:col-span-2 space-y-6">
              <div className="glass-card rounded-xl p-6 md:p-8 border border-border bg-muted/5">
                <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <Sparkles className="size-5 text-violet-400" />
                  What&apos;s Included in Ganesh&apos;s Package?
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  {features.map((feature, idx) => (
                    <div key={idx} className="flex gap-3 items-start p-3.5 rounded-lg bg-violet-950/10 border border-violet-500/10 hover:bg-violet-950/20 transition-all">
                      <CheckCircle className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="text-xs text-muted-foreground leading-relaxed font-medium">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pricing detail & terms card */}
            <div className="space-y-6">
              <div className="glass-card rounded-xl p-6 border border-border bg-gradient-to-b from-cyan-950/15 to-transparent">
                <h3 className="text-base font-bold text-foreground mb-3">Pricing &amp; Timelines</h3>
                <div className="text-2xl font-black gradient-text mb-4">
                  {service.price || 'Contact Ganesh'}
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed mb-4">
                  * Note: Pricing is a flexible guideline. Custom features, advanced requirements, or specific architectural timelines will be discussed during Ganesh&apos;s first consult meeting.
                </p>
                <BookServiceButton
                  serviceId={service.id}
                  serviceName={service.title}
                  label="Request Quote"
                  className="w-full bg-gradient-to-r from-violet-600 to-cyan-500 hover:shadow-lg hover:shadow-violet-500/25 text-white text-xs font-bold py-2 border-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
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

