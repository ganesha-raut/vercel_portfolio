'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, Calendar, CheckCircle2, ShieldCheck, ArrowLeft, ZoomIn, X } from 'lucide-react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface Certificate {
  id: string;
  title: string;
  organization: string;
  image: string | null;
  issueDate: string | null;
  verifyUrl: string | null;
  skills: string | null;
}

interface CertificateDetailClientProps {
  cert: Certificate;
}

export default function CertificateDetailClient({ cert }: CertificateDetailClientProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const skillsList = cert.skills
    ? cert.skills.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  return (
    <>
      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-start mt-4">
        
        {/* Certificate Image Frame */}
        <div 
          onClick={() => cert.image && setLightboxOpen(true)}
          className="glass-card rounded-2xl overflow-hidden border border-border/60 p-4 relative group bg-muted/5 shadow-2xl transition-all duration-500 hover:border-violet-500/30 cursor-zoom-in"
        >
          {cert.image ? (
            <div className="relative overflow-hidden rounded-xl aspect-[1.414/1] w-full">
              <Image 
                src={cert.image} 
                alt={cert.title} 
                fill
                className="object-contain rounded-xl border border-border/50 group-hover:scale-[1.02] transition-transform duration-500" 
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
              
              {/* Zoom hint overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center z-10">
                <div className="bg-black/50 backdrop-blur-sm rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <ZoomIn className="size-6 text-white" />
                </div>
              </div>
            </div>
          ) : (
            <div className="aspect-video w-full flex flex-col items-center justify-center bg-violet-950/20 text-violet-400 rounded-xl">
              <Award className="size-16 animate-pulse" />
              <span className="text-xs font-semibold mt-2">Credential Media Coming Soon</span>
            </div>
          )}
        </div>

        {/* Certificate Metadata and Verify Button */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 md:p-8 border border-border bg-gradient-to-br from-violet-950/10 via-background to-cyan-950/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full blur-2xl -z-10" />
            
            <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-4 text-sm bg-emerald-500/5 border border-emerald-500/10 px-3 py-1.5 rounded-full w-fit">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <ShieldCheck className="size-4.5 shrink-0" />
              Verified Active Credential
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight gradient-text mb-4">
              {cert.title}
            </h1>

            <div className="flex flex-col gap-4 my-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 text-violet-400 flex items-center justify-center font-bold text-lg">
                  🏅
                </div>
                <div>
                  <div className="text-xs text-muted-foreground/60 font-semibold">Issuing Organization</div>
                  <div className="text-foreground font-bold">{cert.organization}</div>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                  <Calendar className="size-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground/60 font-semibold">Issue Date</div>
                  <div className="text-foreground font-bold">{cert.issueDate || 'Verified'}</div>
                </div>
              </div>
            </div>

            {cert.verifyUrl && (
              <Button asChild className="w-full gap-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25 h-11 rounded-xl transition-all pt-2 group">
                <a href={cert.verifyUrl} target="_blank" rel="noopener noreferrer" className="block">
                  Verify Credential Online
                  <ArrowLeft className="w-4 h-4 rotate-180 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            )}
          </div>

          {/* Validated Skills card */}
          {skillsList.length > 0 && (
            <div className="glass-card rounded-2xl p-6 border border-border bg-card/30">
              <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
                <CheckCircle2 className="size-4.5 text-emerald-400" />
                Validated Technical Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {skillsList.map((skill) => (
                  <Badge key={skill} variant="secondary" className="bg-violet-500/10 hover:bg-violet-500/25 text-violet-300 border border-violet-500/20 px-3 py-1 rounded-lg transition-colors">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox dialog for full screen view */}
      <AnimatePresence>
        {lightboxOpen && cert.image && (
          <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
            <DialogContent className="max-w-5xl p-0 bg-black/95 border-white/10 sm:max-w-[calc(100%-2rem)]" showCloseButton={false}>
              <DialogTitle className="sr-only">{cert.title} - Certificate Zoom</DialogTitle>
              <div className="relative">
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close certificate zoom"
                >
                  <X className="size-5" />
                </button>
                <div className="flex items-center justify-center p-4 min-h-[50vh] pt-14">
                  <div className="relative w-full h-[80vh]">
                    <Image
                      src={cert.image}
                      alt={cert.title}
                      fill
                      className="object-contain rounded-lg"
                      sizes="100vw"
                    />
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}
