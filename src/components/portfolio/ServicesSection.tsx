'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { ServicesSkeleton } from '@/components/portfolio/SkeletonLoaders';
import BookServiceButton from '@/components/portfolio/BookServiceButton';
import {
  CheckCircle,
  Sparkles,
  ArrowRight,
  MessageSquare,
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Service {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon: string;
  posterImage?: string;
  price: string;
  features: string[];
  popular: boolean;
}

// ─── ServiceCard ─────────────────────────────────────────────────────────────

function ServiceCard({ service, index, onNavigate }: { service: Service; index: number; onNavigate?: (section: string) => void }) {
  const [imgError, setImgError] = useState(false);
  const hasPoster = service.posterImage && !imgError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`neon-border relative rounded-2xl overflow-hidden group ${
        service.popular
          ? 'md:scale-105 z-10 ring-2 ring-violet-500/40'
          : ''
      }`}
    >
      {/* Popular gradient border effect */}
      {service.popular && (
        <>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/20 via-cyan-500/20 to-pink-500/20" />
          <div className="absolute inset-[1px] rounded-2xl bg-background" />
        </>
      )}

      <div
        className={`relative glass-card rounded-2xl p-4 sm:p-6 h-full flex flex-col transition-all duration-300 ${
          service.popular ? 'border-violet-500/30' : ''
        }`}
      >
        {/* Poster Image */}
        {hasPoster && (
          <Link href={`/services/${service.slug}`} className="relative -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 mb-4 rounded-t-2xl overflow-hidden h-36 sm:h-48 block cursor-pointer">
            <Image
              src={service.posterImage!}
              alt={service.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImgError(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/30 to-transparent" />
          </Link>
        )}

        {/* Popular badge */}
        {service.popular && (
          <div className="absolute -top-0 left-1/2 -translate-x-1/2">
            <Badge className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 px-4 py-1 rounded-b-lg rounded-t-none text-xs font-semibold shadow-lg shadow-violet-500/25">
              <Sparkles className="size-3 mr-1" />
              Most Popular
            </Badge>
          </div>
        )}

        {/* Icon - only show if no poster */}
        {!hasPoster && (
          <div className="text-5xl mb-4 transition-transform duration-300 group-hover:scale-110">
            {service.icon}
          </div>
        )}

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
          <Link href={`/services/${service.slug}`}>
            {service.title}
          </Link>
        </h3>

        {/* Description */}
        <p className="text-xs sm:text-sm text-muted-foreground mb-4 leading-relaxed line-clamp-3">
          {service.description}
        </p>

        {/* Price */}
        <div className="mb-5">
          <span className="text-xl sm:text-2xl font-extrabold gradient-text">
            {service.price}
          </span>
        </div>

        {/* Features list */}
        <ul className="space-y-2.5 mb-6 flex-1">
          {(service.features || []).slice(0, 4).map((feature: any, fIdx: number) => {
            const featureText = typeof feature === 'string' ? feature : (feature?.title || '');
            if (!featureText) return null;
            return (
              <li key={fIdx} className="flex items-start gap-2.5 text-sm">
                <CheckCircle className="size-4 dark:text-emerald-400 text-emerald-600 mt-0.5 shrink-0" />
                <span className="text-muted-foreground">{featureText}</span>
              </li>
            );
          })}
        </ul>

        {/* CTA Button */}
        {service.popular ? (
          <BookServiceButton
            serviceId={service.id}
            serviceName={service.title}
            label="Get Started"
            icon={<Sparkles className="size-4 mr-1.5" />}
            className="w-full rounded-xl transition-all duration-300 bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/25 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          />
        ) : (
          <Link href={`/services/${service.slug}`} className="w-full">
            <Button
              className="w-full rounded-xl transition-all duration-300 bg-foreground/5 border border-border hover:bg-violet-500/10 hover:border-violet-500/30 dark:hover:text-violet-300 hover:text-violet-600"
            >
              Learn More
              <ArrowRight className="size-4 ml-1.5" />
            </Button>
          </Link>
        )}
      </div>
    </motion.div>
  );
}

// ─── ServicesSection ─────────────────────────────────────────────────────────

interface ServicesSectionProps {
  onNavigate?: (section: string) => void;
  limit?: number;
  hideHeader?: boolean;
  hideCta?: boolean;
}

export default function ServicesSection({ onNavigate, limit, hideHeader, hideCta }: ServicesSectionProps) {
  const portfolioData = usePortfolio();
  const services = portfolioData?.services || [];
  const displayedServices = limit ? services.slice(0, limit) : services;

  // Skeleton while loading and no data yet
  if (portfolioData?.loading && services.length === 0) {
    return <ServicesSkeleton />;
  }

  return (
    <section id="services" className="section-padding relative">
      <div className="container mx-auto max-w-7xl">
        {/* Section heading */}
        {!hideHeader && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 dark:text-violet-300 text-violet-600 text-sm font-medium mb-4">
              <Sparkles className="size-4" />
              Services
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              What I{' '}
              <span className="gradient-text">Offer</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
              Professional development services tailored to your needs. From concept to deployment, I deliver high-quality solutions.
            </p>
          </motion.div>
        )}

        {/* Services grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {displayedServices.map((service, idx) => (
            <ServiceCard key={service.id} service={service} index={idx} onNavigate={onNavigate} />
          ))}
        </div>

        {/* CTA Banner */}
        {!hideCta && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16"
          >
            <div className="relative glass-card rounded-2xl p-6 sm:p-8 md:p-12 text-center overflow-hidden">
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 via-cyan-500/5 to-pink-500/5" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-violet-500/10 rounded-full blur-3xl" />

              <div className="relative">
                <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                  Have a project in mind?
                </h3>
                <p className="text-muted-foreground max-w-lg mx-auto mb-6 text-base">
                  Let&apos;s discuss how I can help bring your ideas to life. I&apos;m always open to new challenges and collaborations.
                </p>
                <Button
                  asChild
                  size="lg"
                  className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/25 hover:scale-105 active:scale-95 transition-all duration-300 rounded-xl px-8"
                >
                  <Link href="/contact" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}>
                    <MessageSquare className="size-5 mr-2" />
                    Start a Conversation
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* View All Button */}
        {limit && onNavigate && (
          <div className="mt-12 text-center">
            <Button 
              asChild
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-full px-8 py-6 text-lg transition-transform hover:scale-105"
            >
              <Link href="/services" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}>
                View All Services
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
