'use client';

import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { CertificatesSkeleton } from '@/components/portfolio/SkeletonLoaders';
import Link from 'next/link';
import Image from 'next/image';
import { Eye } from 'lucide-react';

interface CertificateCardProps {
  certificate: {
    id: string;
    slug?: string;
    title: string;
    organization: string;
    issueDate: string;
    image: string;
    verifyUrl?: string;
    skills?: string;
  };
}

function CertificateCard({ certificate }: CertificateCardProps) {
  const finalSlug = certificate.slug || certificate.id;
  return (
    <Link
      href={`/certificate/${finalSlug}`}
      className="relative block rounded-xl overflow-hidden h-56 sm:h-64 md:h-72 group cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-violet-500/10"
      aria-label={`View certificate: ${certificate.title}`}
    >
      {/* Certificate Image */}
      <Image
        src={certificate.image}
        alt={certificate.title}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-105"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/50 to-background/10 transition-all duration-300 group-hover:from-background/95 group-hover:via-background/60 group-hover:to-background/20" />

      {/* Content Overlay */}
      <div className="absolute inset-0 flex flex-col justify-between p-3 sm:p-5">
        {/* Top: View Certificate Button in top-right */}
        <div className="flex justify-end">
          <div
            className="inline-flex items-center justify-center rounded-md font-medium transition-all duration-300 h-8 sm:h-9 gap-1.5 sm:gap-2 bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105 z-10 text-xs sm:text-sm px-3"
          >
            <Eye className="w-4 h-4" />
            View Certificate
          </div>
        </div>

        {/* Bottom: Title + Organization */}
        <div>
          <h3 className="text-base sm:text-lg font-bold text-foreground mb-1 line-clamp-2">
            {certificate.title}
          </h3>
          <p className="text-xs sm:text-sm text-foreground/80">{certificate.organization}</p>
        </div>
      </div>
    </Link>
  );
}

export default function CertificatesSection() {
  const portfolioData = usePortfolio();
  const certificates = portfolioData?.certificates || [];

  // Show skeleton while loading
  if (portfolioData?.loading && certificates.length === 0) {
    return <CertificatesSkeleton />;
  }

  return (
    <section id="certificates" className="section-padding relative">
      <div className="container mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">Certificates & Credentials</span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Professional certifications that validate my expertise and commitment to continuous learning
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-violet-500 to-cyan-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Certificates Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {certificates.map((cert) => (
            <CertificateCard key={cert.id} certificate={cert} />
          ))}
        </div>
      </div>
    </section>
  );
}
