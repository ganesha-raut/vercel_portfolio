'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ArrowRight, MessageSquare, ChevronRight, CheckCircle, X,
  Check, Star, ChevronDown, ChevronUp, Phone, Calendar,
  Clock, Zap, Globe, Shield, ExternalLink, Github,
  ChevronLeft, Calculator,
} from 'lucide-react';
import type { Service } from '@/types/service';
import BookServiceButton from '@/components/portfolio/BookServiceButton';

// ── Animation Variants ────────────────────────────────────────────────────────

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6 },
};

const stagger = (delay = 0) => ({
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5, delay },
});

// ── Section Heading ───────────────────────────────────────────────────────────

function SectionHeading({ badge, title, subtitle }: { badge?: string; title: string; subtitle?: string }) {
  return (
    <motion.div {...fadeUp} className="text-center mb-12 md:mb-16">
      {badge && (
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-4">
          {badge}
        </div>
      )}
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">{title}</h2>
      {subtitle && <p className="text-slate-400 max-w-2xl mx-auto text-base md:text-lg">{subtitle}</p>}
    </motion.div>
  );
}

// ── Hero Section ──────────────────────────────────────────────────────────────

function HeroSection({ service }: { service: Service }) {
  const hero = service.heroData;
  const title = hero?.title || service.title;
  const subtitle = hero?.subtitle || '';
  const description = hero?.description || service.shortDescription || service.description;
  const badge = hero?.badge || service.badge;
  const stats = hero?.statistics?.length
    ? hero.statistics
    : [
        { icon: '⚡', value: '95+', label: 'Lighthouse' },
        { icon: '📱', value: '100%', label: 'Responsive' },
        { icon: '🔍', value: 'A+', label: 'SEO Grade' },
        { icon: '🚀', value: service.deliveryTime || '4 Wks', label: 'Delivery' },
      ];

  return (
    <section className="relative pt-16 pb-20 px-4 overflow-hidden">
      {/* BG */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto max-w-7xl relative">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <Link href="/" className="hover:text-violet-400 transition-colors">Home</Link>
          <ChevronRight className="size-3.5" />
          <Link href="/services" className="hover:text-violet-400 transition-colors">Services</Link>
          <ChevronRight className="size-3.5" />
          <span className="text-slate-300">{service.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Content */}
          <div>
            {badge && (
              <motion.div {...stagger(0)} className="mb-4">
                <Badge className="bg-violet-600/20 text-violet-300 border-violet-500/30 px-4 py-1.5 text-sm">
                  {badge}
                </Badge>
              </motion.div>
            )}

            <motion.h1 {...stagger(0.1)} className="text-4xl sm:text-5xl xl:text-6xl font-black text-white leading-tight mb-4">
              {title}
            </motion.h1>

            {subtitle && (
              <motion.p {...stagger(0.2)} className="text-xl font-semibold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent mb-4">
                {subtitle}
              </motion.p>
            )}

            <motion.p {...stagger(0.25)} className="text-slate-400 text-base md:text-lg leading-relaxed mb-8">
              {description}
            </motion.p>

            <motion.div {...stagger(0.3)} className="flex flex-wrap gap-3 mb-8">
              {hero?.cta1?.enabled !== false && (
                hero?.cta1?.url && hero?.cta1?.url !== '/contact' ? (
                  <Link href={hero.cta1.url}>
                    <Button className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-xl hover:shadow-violet-500/30 hover:scale-105 transition-all px-6 py-5 text-base font-semibold rounded-xl">
                      {hero?.cta1?.text || 'Get Started'} <ArrowRight className="size-4 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <BookServiceButton
                    serviceId={service.id}
                    serviceName={service.title}
                    label={hero?.cta1?.text || 'Get Started'}
                    icon={<ArrowRight className="size-4 ml-2 order-last" />}
                    className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-xl hover:shadow-violet-500/30 hover:scale-105 transition-all px-6 py-5 text-base font-semibold rounded-xl h-auto"
                  />
                )
              )}
              {hero?.cta2?.enabled !== false && (
                <Link href={hero?.cta2?.url || '#features'}>
                  <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-white px-6 py-5 text-base rounded-xl">
                    {hero?.cta2?.text || 'See Examples'}
                  </Button>
                </Link>
              )}
            </motion.div>

            {/* Hero stats */}
            <motion.div {...stagger(0.4)} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.map((stat, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-3 text-center">
                  <div className="text-xl mb-1">{stat.icon}</div>
                  <div className="text-lg font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-slate-500">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Illustration */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            {hero?.illustration || service.featuredImage || service.posterImage ? (
              <div className="relative rounded-3xl overflow-hidden aspect-video border border-white/10 shadow-2xl shadow-violet-500/10">
                <Image
                  src={hero?.illustration || service.featuredImage || service.posterImage}
                  alt={title}
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 to-transparent" />
              </div>
            ) : (
              <div className="relative rounded-3xl border border-white/10 bg-gradient-to-br from-violet-600/10 to-cyan-600/5 flex items-center justify-center aspect-video">
                <span className="text-[100px]">{service.icon || '🚀'}</span>
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(139,92,246,0.1)_0%,_transparent_70%)]" />
              </div>
            )}

            {/* Price badge */}
            {(service.startingPrice || service.price) && (
              <div className="absolute -bottom-4 -right-4 rounded-2xl border border-violet-500/30 bg-violet-600/20 backdrop-blur-sm p-4 shadow-xl">
                <p className="text-xs text-violet-300 mb-0.5">Starting from</p>
                <p className="text-xl font-bold text-white">{service.startingPrice || service.price}</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Features Grid ─────────────────────────────────────────────────────────────

function FeaturesSection({ service }: { service: Service }) {
  const features = service.features || [];
  if (features.length === 0) return null;

  return (
    <section id="features" className="py-20 px-4 bg-white/[0.01] border-t border-white/5">
      <div className="container mx-auto max-w-7xl">
        <SectionHeading badge="✨ What You Get" title="Everything Included" subtitle="A comprehensive suite of features delivered with every project." />
        <div className="flex flex-wrap gap-5 justify-center w-full">
          {features.map((feature: any, i) => (
            <motion.div
              key={i}
              {...stagger(i * 0.06)}
              className="flex-1 min-w-[300px] max-w-full group relative rounded-2xl border border-white/8 bg-slate-900/50 backdrop-blur-sm p-6 hover:border-violet-500/30 hover:bg-slate-900/80 transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/5"
            >
              <div className="text-4xl mb-4 transition-transform duration-300 group-hover:scale-110">
                {typeof feature === 'string' ? '✅' : (feature.icon || '✅')}
              </div>
              <h3 className="font-semibold text-white mb-2">
                {typeof feature === 'string' ? feature : feature.title}
              </h3>
              {typeof feature !== 'string' && feature.description && (
                <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
              )}
              <div className="absolute top-4 right-4 size-2 rounded-full bg-emerald-500/50 group-hover:bg-emerald-400 transition-colors" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Benefits ──────────────────────────────────────────────────────────────────

function BenefitsSection({ service }: { service: Service }) {
  const benefits = service.benefits || [];
  if (benefits.length === 0) return null;

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-7xl">
        <SectionHeading badge="🎁 Benefits" title="Why Choose This Service" subtitle="The advantages that set this service apart from the rest." />
        <div className="flex flex-wrap gap-5 justify-center w-full">
          {benefits.map((benefit: any, i) => (
            <motion.div
              key={i}
              {...stagger(i * 0.08)}
              className="flex-1 min-w-[260px] max-w-full relative rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-slate-900/30 p-6 text-center group hover:border-violet-500/30 transition-all duration-300"
            >
              <div className="size-14 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-3xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                {benefit.icon || '🎁'}
              </div>
              <h3 className="font-semibold text-white mb-2">{benefit.title}</h3>
              {benefit.description && (
                <p className="text-slate-400 text-sm leading-relaxed">{benefit.description}</p>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Process Timeline ──────────────────────────────────────────────────────────

function ProcessSection({ service }: { service: Service }) {
  const steps = service.process || [];
  if (steps.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-white/[0.01] border-t border-white/5">
      <div className="container mx-auto max-w-5xl">
        <SectionHeading badge="⚙️ How It Works" title="Development Process" subtitle="A transparent, structured approach to every project." />
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-violet-500/50 via-cyan-500/30 to-transparent hidden sm:block" />

          <div className="space-y-6">
            {steps.map((step: any, i) => (
              <motion.div
                key={i}
                {...stagger(i * 0.1)}
                className="relative flex gap-6 items-start group"
              >
                {/* Circle */}
                <div className="relative z-10 shrink-0">
                  <div className="size-12 rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-violet-500/30 group-hover:scale-110 transition-transform duration-300">
                    {step.icon || (i + 1)}
                  </div>
                </div>
                <div className="flex-1 rounded-2xl border border-white/8 bg-slate-900/50 backdrop-blur-sm p-5 group-hover:border-violet-500/20 transition-colors">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-violet-400 font-semibold">STEP {i + 1}</span>
                  </div>
                  <h3 className="font-semibold text-white mb-2">{step.title}</h3>
                  {step.description && (
                    <p className="text-slate-400 text-sm leading-relaxed">{step.description}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Pricing ───────────────────────────────────────────────────────────────────

function PricingSection({ service }: { service: Service }) {
  const plans = service.pricingPlans || [];
  if (plans.length === 0) return null;

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-7xl">
        <SectionHeading badge="💰 Pricing" title="Transparent Pricing" subtitle="No hidden fees. Choose the plan that fits your needs." />
        <div className={`grid gap-6 w-full ${
          plans.length === 1 
            ? 'grid-cols-1 max-w-3xl mx-auto' 
            : plans.length === 2 
              ? 'grid-cols-1 sm:grid-cols-2 max-w-5xl mx-auto' 
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        }`}>
          {plans.map((plan: any, i) => (
            <motion.div
              key={i}
              {...stagger(i * 0.1)}
              className={`relative rounded-3xl border p-6 sm:p-8 flex flex-col transition-all duration-300 hover:shadow-xl ${
                plan.popular
                  ? 'border-violet-500/50 bg-gradient-to-b from-violet-600/10 to-slate-900/80 shadow-xl shadow-violet-500/10 md:scale-[1.05] z-10'
                  : 'border-white/10 bg-slate-900/50 hover:border-white/20'
              } ${plans.length === 4 && i === 3 ? 'lg:col-span-3 col-span-1' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 px-4 py-1 text-xs font-semibold shadow-lg">
                    ⭐ Most Popular
                  </Badge>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
                {plan.description && <p className="text-slate-400 text-sm">{plan.description}</p>}
              </div>

              <div className="mb-6">
                <span className="text-4xl font-black text-white">{plan.price}</span>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {(plan.features || []).map((feat: any, j: number) => (
                  <li key={j} className="flex items-start gap-2.5 text-sm">
                    {feat.included !== false
                      ? <Check className="size-4 text-emerald-400 mt-0.5 shrink-0" />
                      : <X className="size-4 text-slate-600 mt-0.5 shrink-0" />}
                    <span className={feat.included !== false ? 'text-slate-300' : 'text-slate-600 line-through'}>
                      {typeof feat === 'string' ? feat : feat.text}
                    </span>
                  </li>
                ))}
              </ul>

              {plan.ctaUrl && plan.ctaUrl !== '/contact' ? (
                <Link href={plan.ctaUrl}>
                  <Button className={`w-full rounded-xl h-11 font-semibold transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/30 hover:scale-[1.02]'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                  }`}>
                    {plan.buttonText || 'Get Started'} <ArrowRight className="size-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <BookServiceButton
                  serviceId={service.id}
                  serviceName={service.title}
                  label={plan.buttonText || 'Get Started'}
                  description={`Interested in plan: ${plan.name} (${plan.price}) for ${service.title}.`}
                  icon={<ArrowRight className="size-4 ml-2 order-last" />}
                  className={`w-full rounded-xl h-11 font-semibold transition-all flex items-center justify-center gap-1.5 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/30 hover:scale-[1.02]'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
                  }`}
                />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Tech Stack ────────────────────────────────────────────────────────────────

function TechStackSection({ service }: { service: Service }) {
  const tech = service.techStack || [];
  if (tech.length === 0) return null;

  const grouped = tech.reduce((acc: Record<string, any[]>, t: any) => {
    const cat = t.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(t);
    return acc;
  }, {});

  return (
    <section className="py-20 px-4 bg-white/[0.01] border-t border-white/5">
      <div className="container mx-auto max-w-7xl">
        <SectionHeading badge="🛠️ Tech Stack" title="Technologies Used" subtitle="Modern, battle-tested tools for production-ready solutions." />
        {Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="mb-8">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">{category}</h3>
            <div className="flex flex-wrap gap-3">
              {items.map((t: any, i) => (
                <motion.div
                  key={i}
                  {...stagger(i * 0.05)}
                  className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-white/10 bg-slate-900/50 backdrop-blur-sm hover:border-violet-500/30 hover:bg-slate-900/80 transition-all duration-200 group"
                >
                  <span className="text-xl">{t.icon || '🔧'}</span>
                  <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{t.name}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Related Projects ──────────────────────────────────────────────────────────

function RelatedProjectsSection({ service, projects }: { service: Service; projects: any[] }) {
  if (projects.length === 0) return null;

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-7xl">
        <SectionHeading badge="📂 Portfolio" title="Related Projects" subtitle="Real-world examples of this service in action." />
        <div className="flex flex-wrap gap-5 justify-center w-full">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              {...stagger(i * 0.1)}
              className="flex-1 min-w-[300px] max-w-full group rounded-2xl border border-white/8 bg-slate-900/50 overflow-hidden hover:border-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/5"
            >
              {project.image && (
                <div className="relative h-44 overflow-hidden">
                  <Image src={project.image} alt={project.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                </div>
              )}
              <div className="p-5">
                <h3 className="font-semibold text-white mb-1 group-hover:text-violet-300 transition-colors">{project.title}</h3>
                <p className="text-slate-400 text-sm line-clamp-2 mb-4">{project.description}</p>
                <div className="flex flex-wrap gap-2">
                  <Link href={`/project/${project.slug}`}>
                    <Button size="sm" className="h-8 text-xs bg-violet-600 hover:bg-violet-700 text-white border-0 shadow-md">
                      Case Study
                    </Button>
                  </Link>
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline" className="h-8 text-xs border-white/10 bg-white/5 hover:bg-white/10 text-slate-300">
                        <ExternalLink className="size-3 mr-1" /> Live
                      </Button>
                    </a>
                  )}
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline" className="h-8 text-xs border-white/10 bg-white/5 hover:bg-white/10 text-slate-300">
                        <Github className="size-3 mr-1" /> Code
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Testimonials Carousel ─────────────────────────────────────────────────────

function TestimonialsSection({ service }: { service: Service }) {
  const testimonials = service.serviceTestimonials || [];
  const [current, setCurrent] = useState(0);
  if (testimonials.length === 0) return null;

  const prev = () => setCurrent(c => (c - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent(c => (c + 1) % testimonials.length);

  return (
    <section className="py-20 px-4 bg-white/[0.01] border-t border-white/5">
      <div className="container mx-auto max-w-4xl">
        <SectionHeading badge="💬 Reviews" title="Client Testimonials" />
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-8 sm:p-10 text-center"
            >
              {/* Stars */}
              <div className="flex justify-center gap-1 mb-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`size-5 ${i < (testimonials[current] as any).rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                ))}
              </div>
              <p className="text-lg sm:text-xl text-slate-200 leading-relaxed mb-8 italic">
                &ldquo;{(testimonials[current] as any).review}&rdquo;
              </p>
              <div className="flex items-center justify-center gap-3">
                {(testimonials[current] as any).profileImage && (
                  <div className="relative size-12 rounded-full overflow-hidden border border-white/10">
                    <Image src={(testimonials[current] as any).profileImage} alt={(testimonials[current] as any).name} fill className="object-cover" />
                  </div>
                )}
                <div className="text-left">
                  <p className="font-semibold text-white">{(testimonials[current] as any).name}</p>
                  <p className="text-sm text-slate-400">{(testimonials[current] as any).position}{(testimonials[current] as any).company ? ` @ ${(testimonials[current] as any).company}` : ''}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <Button size="icon" variant="ghost" onClick={prev} className="text-slate-400 hover:text-white hover:bg-white/10 rounded-full">
                <ChevronLeft className="size-5" />
              </Button>
              <div className="flex gap-1.5">
                {testimonials.map((_, i) => (
                  <button key={i} onClick={() => setCurrent(i)}
                    className={`size-2 rounded-full transition-all ${i === current ? 'bg-violet-400 w-5' : 'bg-slate-700 hover:bg-slate-500'}`}
                  />
                ))}
              </div>
              <Button size="icon" variant="ghost" onClick={next} className="text-slate-400 hover:text-white hover:bg-white/10 rounded-full">
                <ChevronRight className="size-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────

function FAQSection({ service }: { service: Service }) {
  const faqs = service.faqs || [];
  const [open, setOpen] = useState<number | null>(null);
  if (faqs.length === 0) return null;

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-3xl">
        <SectionHeading badge="❓ FAQ" title="Frequently Asked Questions" />
        <div className="space-y-3">
          {faqs.map((faq: any, i) => (
            <motion.div
              key={i}
              {...stagger(i * 0.06)}
              className="rounded-2xl border border-white/10 bg-slate-900/60 overflow-hidden"
            >
              <button
                className="w-full flex items-center justify-between p-5 text-left"
                onClick={() => setOpen(open === i ? null : i)}
              >
                <span className="font-medium text-white text-sm pr-4">{faq.question}</span>
                {open === i
                  ? <ChevronUp className="size-4 text-violet-400 shrink-0" />
                  : <ChevronDown className="size-4 text-slate-500 shrink-0" />}
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm text-slate-400 leading-relaxed">{faq.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Cost Estimator ────────────────────────────────────────────────────────────

const ESTIMATOR_OPTIONS: { key: string; label: string; options: { label: string; cost: number }[] }[] = [
  {
    key: 'type',
    label: 'Project Scope / Tiers',
    options: [
      { label: 'Starter Package', cost: 0 },
      { label: 'Business Growth', cost: 10000 },
      { label: 'Advanced Features', cost: 25000 },
      { label: 'Enterprise Custom Solution', cost: 50000 },
    ],
  },
  {
    key: 'scale',
    label: 'Project Scale / Pages',
    options: [
      { label: 'Small (1–5 pages/modules)', cost: 0 },
      { label: 'Medium (6–12 pages/modules)', cost: 8000 },
      { label: 'Large (12+ pages/modules)', cost: 20000 },
    ],
  },
  {
    key: 'auth',
    label: 'Authentication & Access Controls',
    options: [
      { label: 'None', cost: 0 },
      { label: 'Standard Authentication (Email/Password)', cost: 5000 },
      { label: 'Advanced Auth (MFA, Social, User Roles)', cost: 12000 },
    ],
  },
  {
    key: 'dashboard',
    label: 'Admin Control Panels & Dashboards',
    options: [
      { label: 'None', cost: 0 },
      { label: 'Standard Admin Dashboard', cost: 8000 },
      { label: 'Advanced CMS & Analytics Dashboard', cost: 22000 },
    ],
  },
  {
    key: 'ai',
    label: 'AI Integrations',
    options: [
      { label: 'None', cost: 0 },
      { label: 'Intelligent AI Chatbot', cost: 10000 },
      { label: 'Agentic AI / Stateful Multi-Agent System', cost: 30000 },
    ],
  },
  {
    key: 'payments',
    label: 'Payment Gateway Integration',
    options: [
      { label: 'None', cost: 0 },
      { label: 'Standard Integration (Razorpay, Stripe)', cost: 7000 },
    ],
  },
];

function CostEstimatorSection({ service }: { service: Service }) {
  const defaults = ESTIMATOR_OPTIONS.map(o => o.options[0]);
  const [selections, setSelections] = useState(defaults);

  const basePrice = useMemo(() => {
    const raw = service.startingPrice || service.price || "₹15,000";
    const cleaned = raw.replace(/[^0-9]/g, '');
    return parseInt(cleaned, 10) || 15000;
  }, [service]);

  const totalCost = basePrice + selections.reduce((sum, s) => sum + s.cost, 0);

  const select = (groupIdx: number, optIdx: number) => {
    setSelections(prev => prev.map((s, i) => i === groupIdx ? ESTIMATOR_OPTIONS[i].options[optIdx] : s));
  };

  const selectedDetails = ESTIMATOR_OPTIONS.map((g, idx) => `${g.label}: ${selections[idx].label}`).join(', ');
  const bookingDescription = `Custom quote request for "${service.title}". Estimated Cost: ₹${totalCost.toLocaleString()}.\nSelected Configurations: ${selectedDetails}`;

  return (
    <section className="py-20 px-4 bg-white/[0.01] border-t border-white/5">
      <div className="container mx-auto max-w-4xl">
        <SectionHeading badge="🧮 Cost Estimator" title="Estimate Your Project" subtitle="Get a rough idea of the project budget. Request a custom quote based on your choices." />

        <div className="rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-sm p-6 sm:p-8">
          <div className="grid gap-6 mb-8">
            {ESTIMATOR_OPTIONS.map((group, gi) => (
              <div key={group.key}>
                <p className="text-sm font-semibold text-slate-300 mb-3">{group.label}</p>
                <div className="flex flex-wrap gap-2">
                  {group.options.map((opt, oi) => (
                    <button
                      key={oi}
                      onClick={() => select(gi, oi)}
                      className={`px-4 py-2 rounded-xl text-sm transition-all ${
                        selections[gi] === opt
                          ? 'bg-violet-600/30 text-violet-300 border border-violet-500/50 shadow-sm shadow-violet-500/20'
                          : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Result */}
          <div className="rounded-2xl bg-gradient-to-r from-violet-600/10 to-cyan-600/10 border border-violet-500/20 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
              <p className="text-xs text-slate-400 mb-1">Estimated Cost</p>
              <p className="text-4xl font-black bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                ₹{totalCost.toLocaleString()}
              </p>
            </div>
            <BookServiceButton
              serviceId={service.id}
              serviceName={service.title}
              label="Request Quote"
              description={bookingDescription}
              icon={<ArrowRight className="size-4 ml-2 order-last" />}
              className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/30 hover:scale-105 transition-all whitespace-nowrap px-6 h-auto"
            />
          </div>
          <p className="text-xs text-slate-500 text-center mt-3">* Estimates are approximate. Final pricing varies based on specific requirements.</p>
        </div>
      </div>
    </section>
  );
}

// ── CTA Section ───────────────────────────────────────────────────────────────

function CTASection({ service }: { service: Service }) {
  const cta = service.ctaData;

  return (
    <section className="py-20 px-4">
      <div className="container mx-auto max-w-4xl">
        <motion.div
          {...fadeUp}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-cyan-600/10 to-pink-600/20" />
          <div className="absolute inset-[1px] rounded-3xl bg-slate-900/80 backdrop-blur-sm" />
          <div className="absolute inset-0 border border-violet-500/20 rounded-3xl" />
          <div className="relative p-8 sm:p-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              {cta?.heading || "Ready to Get Started?"}
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto mb-8 text-lg">
              {cta?.description || "Let's build something amazing together. Schedule a free discovery call to discuss your project."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {cta?.primaryButton?.enabled !== false && (
                cta?.primaryButton?.url && cta?.primaryButton?.url !== '/contact' ? (
                  <Link href={cta.primaryButton.url}>
                    <Button className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-xl hover:shadow-violet-500/30 hover:scale-105 transition-all px-8 py-5 text-base font-semibold rounded-xl">
                      <MessageSquare className="size-5 mr-2" />
                      {cta?.primaryButton?.text || 'Start a Project'}
                    </Button>
                  </Link>
                ) : (
                  <BookServiceButton
                    serviceId={service.id}
                    serviceName={service.title}
                    label={cta?.primaryButton?.text || 'Start a Project'}
                    icon={<MessageSquare className="size-5 mr-2" />}
                    className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-xl hover:shadow-violet-500/30 hover:scale-105 transition-all px-8 py-5 text-base font-semibold rounded-xl h-auto"
                  />
                )
              )}
              {cta?.whatsappButton?.enabled && (
                <a href={cta.whatsappButton.url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 px-8 py-5 text-base rounded-xl">
                    <Phone className="size-5 mr-2" />
                    {cta.whatsappButton.text || 'WhatsApp'}
                  </Button>
                </a>
              )}
              {cta?.calendlyButton?.enabled && (
                <a href={cta.calendlyButton.url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 px-8 py-5 text-base rounded-xl">
                    <Calendar className="size-5 mr-2" />
                    {cta.calendlyButton.text || 'Schedule a Call'}
                  </Button>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ── Related Services ──────────────────────────────────────────────────────────

function RelatedServicesSection({ currentSlug, allServices }: { currentSlug: string; allServices: any[] }) {
  const related = allServices
    .filter(s => s.slug !== currentSlug && (s.status === 'published' || !s.status))
    .slice(0, 3);

  if (related.length === 0) return null;

  return (
    <section className="py-20 px-4 bg-white/[0.01] border-t border-white/5">
      <div className="container mx-auto max-w-7xl">
        <SectionHeading badge="🔗 More Services" title="Related Services" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {related.map((s, i) => (
            <motion.div key={s.id} {...stagger(i * 0.1)}>
              <Link href={`/services/${s.slug}`} className="block group rounded-2xl border border-white/8 bg-slate-900/50 p-6 hover:border-violet-500/30 hover:bg-slate-900/80 transition-all duration-300 hover:shadow-lg hover:shadow-violet-500/5">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{s.icon || '🔧'}</span>
                  <Badge className="bg-white/5 text-slate-400 border-white/10 text-xs">{s.category}</Badge>
                </div>
                <h3 className="font-semibold text-white mb-2 group-hover:text-violet-300 transition-colors">{s.title}</h3>
                <p className="text-slate-400 text-sm line-clamp-2 mb-4">{s.shortDescription || s.description}</p>
                <div className="flex items-center gap-2 text-violet-400 text-sm font-medium">
                  Learn More <ArrowRight className="size-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

interface ServiceDetailClientProps {
  service: Service & { relatedProjectDetails?: any[]; allServices?: any[] };
}

export default function ServiceDetailClient({ service }: ServiceDetailClientProps) {
  const relatedProjects = (service as any).relatedProjectDetails || [];
  const allServices = (service as any).allServices || [];

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Ambient bg */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950 via-slate-950/95 to-slate-950" />
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-violet-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-cyan-600/5 rounded-full blur-3xl" />
      </div>

      <HeroSection service={service} />
      <PricingSection service={service} />
      <FeaturesSection service={service} />
      <BenefitsSection service={service} />
      <ProcessSection service={service} />
      <TechStackSection service={service} />
      <RelatedProjectsSection service={service} projects={relatedProjects} />
      <TestimonialsSection service={service} />
      <FAQSection service={service} />
      <CostEstimatorSection service={service} />
      <CTASection service={service} />
      <RelatedServicesSection currentSlug={service.slug} allServices={allServices} />

      {/* Floating buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        {service.ctaData?.whatsappButton?.enabled && (
          <motion.a
            href={service.ctaData.whatsappButton.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1 }}
            className="size-12 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 transition-all hover:scale-110"
            title="WhatsApp"
          >
            <span className="text-xl">💬</span>
          </motion.a>
        )}
        <motion.button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2 }}
          className="size-12 rounded-full bg-violet-600 hover:bg-violet-700 flex items-center justify-center shadow-lg shadow-violet-500/30 transition-all hover:scale-110"
          title="Back to top"
        >
          <ChevronUp className="size-5 text-white" />
        </motion.button>

        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5 }}
          className="fixed bottom-24 right-6"
        >
          <BookServiceButton
            serviceId={service.id}
            serviceName={service.title}
            label="Get Quote"
            icon={<MessageSquare className="size-4 mr-2" />}
            className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-xl shadow-violet-500/30 hover:scale-105 transition-all rounded-full px-5 py-5 text-sm font-semibold h-auto"
          />
        </motion.div>
      </div>
    </div>
  );
}
