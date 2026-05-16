'use client';

import { useState, useCallback } from 'react';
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
import { ExternalLink, Calendar, Building2, Award, Eye, X, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface CertificateCardProps {
  certificate: typeof fallbackCertificates[number];
}

function CertificateCard({ certificate }: CertificateCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const skills = certificate.skills.split(',').map(s => s.trim());

  const handleDialogClose = useCallback(() => {
    setDialogOpen(false);
    // Reset zoom after dialog close animation
    setTimeout(() => setIsZoomed(false), 200);
  }, []);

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
                  <Award className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                  <Badge variant="secondary" className="bg-violet-500/20 text-violet-700 dark:text-violet-300 border-violet-500/30 text-xs">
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
              {/* View Certificate Button - More prominent */}
              <div className="absolute bottom-3 right-3 z-10">
                <Button
                  size="sm"
                  className="h-9 gap-2 bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all duration-300 hover:scale-105"
                  onClick={(e) => {
                    e.stopPropagation();
                    setDialogOpen(true);
                  }}
                >
                  <Eye className="w-4 h-4" />
                  View Certificate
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
                <Building2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span className="text-sm text-foreground/80">{certificate.organization}</span>
              </div>

              {/* Issue Date */}
              <div className="flex items-center gap-2 mb-4">
                <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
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
                      className="text-xs border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20"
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
                className="w-full border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 dark:hover:text-cyan-200 hover:text-cyan-800"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                Verify Certificate
              </Button>
            </a>
          </div>
        </div>
      </div>

      {/* Certificate View Dialog - Enhanced for prominent image display */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) handleDialogClose(); }}>
        <DialogContent className="sm:max-w-4xl max-h-[95vh] overflow-y-auto p-0 gap-0">
          {/* Header - compact */}
          <DialogHeader className="px-6 pt-5 pb-3 border-b border-border/50">
            <DialogTitle className="flex items-center gap-2.5 text-lg">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10 dark:bg-violet-500/20">
                <Award className="w-4.5 h-4.5 text-violet-600 dark:text-violet-400" />
              </div>
              <span className="text-foreground">{certificate.title}</span>
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm pl-[42px]">
              View and verify your certificate
            </DialogDescription>
          </DialogHeader>

          {/* Certificate Image - Main focus, takes up most of the space */}
          <div className="relative px-6 pt-4 pb-2">
            {/* Zoom controls */}
            <div className="absolute top-4 right-6 z-10 flex items-center gap-1.5">
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-lg bg-background/80 backdrop-blur-sm border border-border/50 hover:bg-background shadow-sm"
                onClick={() => setIsZoomed(!isZoomed)}
                title={isZoomed ? 'Zoom out' : 'Zoom in'}
              >
                {isZoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </Button>
            </div>

            {/* Image container with subtle background for contrast */}
            <div
              className={`relative w-full rounded-lg overflow-hidden border border-border/30 transition-all duration-300 ${
                isZoomed ? 'bg-muted/20' : 'bg-muted/40'
              }`}
              style={{
                backgroundImage: isZoomed
                  ? 'linear-gradient(45deg, hsl(var(--muted)) 25%, transparent 25%), linear-gradient(-45deg, hsl(var(--muted)) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, hsl(var(--muted)) 75%), linear-gradient(-45deg, transparent 75%, hsl(var(--muted)) 75%)'
                  : undefined,
                backgroundSize: isZoomed ? '20px 20px' : undefined,
                backgroundPosition: isZoomed ? '0 0, 0 10px, 10px -10px, -10px 0px' : undefined,
              }}
            >
              <img
                src={certificate.image}
                alt={certificate.title}
                className={`w-full object-contain transition-all duration-500 cursor-zoom-in ${
                  isZoomed ? 'max-h-[85vh] scale-100' : 'max-h-[60vh]'
                }`}
                onClick={() => setIsZoomed(!isZoomed)}
                role="img"
                aria-label={`Certificate: ${certificate.title}. Click to ${isZoomed ? 'zoom out' : 'zoom in'}`}
              />
            </div>

            {/* Zoom hint */}
            {!isZoomed && (
              <p className="text-center text-xs text-muted-foreground mt-2 flex items-center justify-center gap-1">
                <Maximize2 className="w-3 h-3" />
                Click the image or zoom button to enlarge
              </p>
            )}
          </div>

          {/* Certificate Details - Clean layout below image */}
          <div className="px-6 pb-5 pt-3 space-y-4">
            {/* Divider */}
            <div className="h-px bg-border/50" />

            {/* Organization & Date Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-7 h-7 rounded-md bg-cyan-500/10 dark:bg-cyan-500/20">
                  <Building2 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                </div>
                <span className="text-sm font-medium text-foreground/80">{certificate.organization}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex items-center justify-center w-7 h-7 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20">
                  <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="text-sm font-medium text-foreground/80">Issued: {certificate.issueDate}</span>
              </div>
            </div>

            {/* Skills Badges */}
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2.5 font-medium">Skills Gained</p>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="outline"
                    className="text-xs border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 transition-colors"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={certificate.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button
                  variant="outline"
                  className="w-full border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 dark:hover:text-cyan-200 hover:text-cyan-800 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Verify Certificate
                </Button>
              </a>
              <Button
                variant="secondary"
                className="flex-1"
                onClick={handleDialogClose}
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
