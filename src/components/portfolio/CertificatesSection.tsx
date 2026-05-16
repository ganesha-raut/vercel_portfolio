'use client';

import { useState } from 'react';
import { certificates as fallbackCertificates } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ExternalLink, Calendar, Building2, Award, Eye, X } from 'lucide-react';

interface CertificateCardProps {
  certificate: typeof fallbackCertificates[number];
}

function CertificateCard({ certificate }: CertificateCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const skills = certificate.skills.split(',').map(s => s.trim());

  return (
    <>
      <div
        className="perspective-1000"
        onMouseEnter={() => setIsFlipped(true)}
        onMouseLeave={() => setIsFlipped(false)}
      >
        <div
          className="relative preserve-3d transition-transform duration-700 ease-in-out h-72"
          style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0)' }}
        >
          {/* Front Side */}
          <div className="absolute inset-0 backface-hidden rounded-xl overflow-hidden">
            <div className="relative w-full h-full group">
              {/* Certificate Image */}
              <img
                src={certificate.image}
                alt={certificate.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                loading="lazy"
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent" />
              {/* Title Overlay at Bottom */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-4 h-4 dark:text-violet-400 text-violet-600" />
                  <Badge variant="secondary" className="bg-violet-500/20 dark:text-violet-300 text-violet-600 border-violet-500/30 text-xs">
                    Certificate
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1 line-clamp-2">
                  {certificate.title}
                </h3>
                <p className="text-sm text-foreground/70">{certificate.organization}</p>
              </div>
              {/* Shimmer Effect */}
              <div className="absolute inset-0 animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              {/* Hover hint */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="bg-background/50 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-foreground/80">
                  Hover to flip
                </div>
              </div>
              {/* View Certificate Button */}
              <div className="absolute bottom-3 right-3 z-10">
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-8 gap-1.5 bg-background/70 backdrop-blur-sm hover:bg-background/90 text-foreground border-border/50 shadow-md"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDialogOpen(true);
                  }}
                >
                  <Eye className="w-3.5 h-3.5" />
                  View
                </Button>
              </div>
            </div>
          </div>

          {/* Back Side */}
          <div
            className="absolute inset-0 backface-hidden rounded-xl glass-card p-6 flex flex-col justify-between"
            style={{ transform: 'rotateY(180deg)' }}
          >
            <div>
              {/* Title */}
              <h3 className="text-lg font-bold text-foreground mb-3">
                {certificate.title}
              </h3>

              {/* Organization */}
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 dark:text-cyan-400 text-cyan-600" />
                <span className="text-sm text-foreground/80">{certificate.organization}</span>
              </div>

              {/* Issue Date */}
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 dark:text-emerald-400 text-emerald-600" />
                <span className="text-sm text-foreground/80">Issued: {certificate.issueDate}</span>
              </div>

              {/* Skills Badges */}
              <div className="mb-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Skills Gained</p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="text-xs border-violet-500/30 bg-violet-500/10 dark:text-violet-300 text-violet-600 hover:bg-violet-500/20"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Verify Button */}
            <a
              href={certificate.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button
                variant="outline"
                size="sm"
                className="w-full border-cyan-500/30 bg-cyan-500/10 dark:text-cyan-300 text-cyan-600 hover:bg-cyan-500/20 dark:hover:text-cyan-200 hover:text-cyan-700"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                Verify Certificate
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Certificate View Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 dark:text-violet-400 text-violet-600" />
              {certificate.title}
            </DialogTitle>
            <DialogDescription>
              Certificate details and verification
            </DialogDescription>
          </DialogHeader>

          {/* Certificate Image */}
          <div className="w-full rounded-lg overflow-hidden border border-border/50 bg-muted/30">
            <img
              src={certificate.image}
              alt={certificate.title}
              className="w-full max-h-[70vh] object-contain"
            />
          </div>

          {/* Certificate Details */}
          <div className="space-y-4">
            {/* Title */}
            <div>
              <h3 className="text-xl font-bold text-foreground">{certificate.title}</h3>
            </div>

            {/* Organization & Date */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 dark:text-cyan-400 text-cyan-600" />
                <span className="text-sm text-foreground/80">{certificate.organization}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 dark:text-emerald-400 text-emerald-600" />
                <span className="text-sm text-foreground/80">Issued: {certificate.issueDate}</span>
              </div>
            </div>

            {/* Skills Badges */}
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Skills Gained</p>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="text-xs border-violet-500/30 bg-violet-500/10 dark:text-violet-300 text-violet-600 hover:bg-violet-500/20"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button
                  variant="outline"
                  className="w-full border-cyan-500/30 bg-cyan-500/10 dark:text-cyan-300 text-cyan-600 hover:bg-cyan-500/20 dark:hover:text-cyan-200 hover:text-cyan-700"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Verify Certificate
                </Button>
              </a>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setDialogOpen(false)}
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function CertificatesSection() {
  const portfolioData = usePortfolio();
  const certificates = portfolioData?.certificates || fallbackCertificates;

  return (
    <section id="certificates" className="section-padding relative">
      <div className="container mx-auto">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">Certificates & Credentials</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Professional certifications that validate my expertise and commitment to continuous learning
          </p>
          <div className="w-20 h-1 bg-gradient-to-r from-violet-500 to-cyan-500 mx-auto mt-4 rounded-full" />
        </div>

        {/* Certificates Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert) => (
            <CertificateCard key={cert.id} certificate={cert} />
          ))}
        </div>
      </div>
    </section>
  );
}
