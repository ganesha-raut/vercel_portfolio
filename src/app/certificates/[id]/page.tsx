import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import { ArrowLeft, Award, Calendar, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/portfolio/ThemeToggle';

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

  // Parse list of skills
  const skillsList = cert.skills
    ? cert.skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-violet-500/30 selection:text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-violet-600 shadow-md group-hover:shadow-violet-500/40 transition-shadow">
              <img src="/favicon.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-lg font-bold gradient-text tracking-tight">Ganesh Raut</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/#certificates">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                All Certificates
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="container mx-auto max-w-4xl px-4 pt-28 pb-16">
        <div className="mb-6">
          <Link href="/#certificates" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
            <ArrowLeft className="size-4 mr-2 transition-transform group-hover:-translate-x-1" />
            Back to Certificates
          </Link>
        </div>

        {/* Certificate Display and Meta grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Certificate image display */}
          <div className="glass-card rounded-2xl overflow-hidden border border-border p-4 relative group bg-muted/10 shadow-xl">
            {cert.image ? (
              <img 
                src={cert.image} 
                alt={cert.title} 
                className="w-full h-auto object-contain rounded-xl border border-border/50 group-hover:scale-[1.01] transition-transform duration-300" 
              />
            ) : (
              <div className="aspect-video w-full flex flex-col items-center justify-center bg-violet-950/20 text-violet-400 rounded-xl">
                <Award className="size-16 animate-pulse" />
                <span className="text-xs font-semibold mt-2">Credential Media Coming Soon</span>
              </div>
            )}
          </div>

          {/* Certificate dynamic metadata details */}
          <div className="space-y-6">
            <div className="glass-card rounded-xl p-6 md:p-8 border border-border bg-gradient-to-br from-violet-950/10 via-background to-cyan-950/5">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-3 text-sm">
                <ShieldCheck className="size-5 shrink-0" />
                Verified Active Credential
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight gradient-text mb-3">
                {cert.title}
              </h1>

              <div className="flex flex-col gap-3.5 my-5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-violet-500/10 text-violet-400 flex items-center justify-center font-bold">
                    O
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground/60 font-semibold">Issuing Organization</div>
                    <div className="text-foreground font-bold">{cert.organization}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <Calendar className="size-4" />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground/60 font-semibold">Issue Date</div>
                    <div className="text-foreground font-bold">{cert.issueDate || 'Verified'}</div>
                  </div>
                </div>
              </div>

              {cert.verifyUrl && (
                <a href={cert.verifyUrl} target="_blank" rel="noopener noreferrer" className="block pt-2">
                  <Button className="w-full gap-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25">
                    Verify Credential Online
                  </Button>
                </a>
              )}
            </div>

            {/* Validated Skills card */}
            {skillsList.length > 0 && (
              <div className="glass-card rounded-xl p-6 border border-border">
                <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                  <CheckCircle2 className="size-4.5 text-emerald-400" />
                  Validated Technical Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skillsList.map((skill) => (
                    <Badge key={skill} variant="secondary" className="bg-violet-500/10 text-violet-300 border border-violet-500/20 px-2.5 py-1">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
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
