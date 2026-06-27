'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Search, Sparkles, ArrowRight, MessageSquare, ChevronRight,
  CheckCircle, Clock, Filter, SlidersHorizontal, X, ChevronDown, ChevronUp,
  Zap, Star, Phone,
} from 'lucide-react';

import BookServiceButton from '@/components/portfolio/BookServiceButton';

// ── Types ─────────────────────────────────────────────────────────────────────

interface ServiceFeature { icon: string; title: string; description: string; }

interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string;
  icon: string;
  featuredImage: string;
  posterImage: string;
  badge: string;
  isPopular: boolean;
  popular: boolean;
  status: string;
  startingPrice: string;
  price: string;
  currency: string;
  deliveryTime: string;
  features: ServiceFeature[] | string[];
  order: number;
}

// ── Service Card ──────────────────────────────────────────────────────────────

function ServiceCard({ service, index }: { service: ServiceItem; index: number }) {
  const [imgError, setImgError] = useState(false);
  const image = service.featuredImage || service.posterImage;
  const hasImage = image && !imgError;
  const price = service.startingPrice || service.price;
  const isPopular = service.isPopular || service.popular;
  const desc = service.shortDescription || service.description;

  // Normalize features to display strings
  const featureStrings = useMemo(() => {
    const raw = service.features || [];
    return (raw as any[]).slice(0, 4).map((f: any) =>
      typeof f === 'string' ? f : (f?.title || '')
    ).filter(Boolean);
  }, [service.features]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className={`relative rounded-2xl overflow-hidden group flex flex-col ${isPopular ? 'md:scale-[1.03] z-10' : ''}`}
    >
      {/* Gradient border for popular */}
      {isPopular && (
        <>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600/30 via-cyan-500/20 to-pink-500/20" />
          <div className="absolute inset-[1px] rounded-2xl bg-slate-950" />
        </>
      )}

      <div className={`relative flex flex-col h-full rounded-2xl border transition-all duration-300 group-hover:border-violet-500/40 group-hover:shadow-xl group-hover:shadow-violet-500/10 ${
        isPopular ? 'border-violet-500/40 bg-slate-900/80 backdrop-blur-sm' : 'border-white/8 bg-slate-900/60 backdrop-blur-sm'
      }`}>

        {/* Image */}
        {hasImage ? (
          <Link href={`/services/${service.slug}`} className="relative overflow-hidden h-44 rounded-t-2xl block shrink-0">
            <Image
              src={image}
              alt={service.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              onError={() => setImgError(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
            {service.badge && (
              <div className="absolute top-3 left-3">
                <Badge className="bg-violet-600/90 text-white border-0 text-xs backdrop-blur-sm">{service.badge}</Badge>
              </div>
            )}
          </Link>
        ) : null}

        <div className="flex flex-col flex-1 p-5 sm:p-6">
          {/* Popular badge */}
          {isPopular && (
            <div className="flex justify-center -mt-2 mb-3">
              <Badge className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 px-4 py-1 text-xs font-semibold shadow-lg shadow-violet-500/25">
                <Sparkles className="size-3 mr-1" /> Most Popular
              </Badge>
            </div>
          )}

          {/* Icon + Category */}
          <div className="flex items-center justify-between mb-3">
            {!hasImage && (
              <div className="text-4xl transition-transform duration-300 group-hover:scale-110">
                {service.icon || '🔧'}
              </div>
            )}
            {service.category && (
              <Badge className="ml-auto bg-white/5 text-slate-400 border-white/10 text-xs">
                {service.category}
              </Badge>
            )}
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-violet-300 transition-colors leading-tight">
            <Link href={`/services/${service.slug}`}>{service.title}</Link>
          </h3>

          {/* Description */}
          <p className="text-sm text-slate-400 leading-relaxed line-clamp-2 mb-4 flex-1">
            {desc}
          </p>

          {/* Price + Delivery */}
          <div className="flex items-center gap-3 mb-4">
            {price && (
              <span className="text-lg font-extrabold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
                {price}
              </span>
            )}
            {service.deliveryTime && (
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Clock className="size-3" /> {service.deliveryTime}
              </div>
            )}
          </div>

          {/* Features */}
          {featureStrings.length > 0 && (
            <ul className="space-y-1.5 mb-5">
              {featureStrings.map((f, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-slate-400">
                  <CheckCircle className="size-3.5 text-emerald-500 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          )}

          {/* CTAs */}
          <div className="flex gap-2 mt-auto">
            <Link href={`/services/${service.slug}`} className="flex-1">
              <Button
                variant="outline"
                className="w-full border-white/10 bg-white/5 hover:bg-violet-500/10 hover:border-violet-500/30 hover:text-violet-300 text-slate-300 transition-all text-sm h-9"
              >
                Learn More <ArrowRight className="size-3.5 ml-1.5" />
              </Button>
            </Link>
            <BookServiceButton
              serviceId={service.id}
              serviceName={service.title}
              label="Quote"
              description={`I am interested in requesting a quote for your service: "${service.title}". Starting price: ${price || 'N/A'}.`}
              icon={<MessageSquare className="size-3.5 mr-1.5" />}
              className={`h-9 px-4 text-sm font-medium transition-all flex items-center justify-center cursor-pointer border ${
                isPopular
                  ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-lg hover:shadow-violet-500/25 hover:scale-105 border-transparent'
                  : 'bg-violet-600/20 text-violet-300 hover:bg-violet-600/30 border-violet-500/30'
              }`}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── FAQ Item ─────────────────────────────────────────────────────────────────

const FAQS = [
  { q: 'How long does a typical project take?', a: 'Project timelines vary depending on complexity. Simple websites take 1-2 weeks, while complex full-stack applications with AI features typically take 4-8 weeks. We\'ll give you a precise timeline after the initial discovery call.' },
  { q: 'Do you offer post-launch support?', a: 'Yes! All projects come with 30 days of free bug fixes post-launch. Extended maintenance packages are available for ongoing support, updates, and feature additions.' },
  { q: 'What is your payment structure?', a: 'We typically work with 50% upfront and 50% on delivery for most projects. For larger engagements, milestone-based payments are available.' },
  { q: 'Can I see your previous work?', a: 'Absolutely! Check out our Projects section to see detailed case studies of previous work, including live demos and GitHub repositories.' },
  { q: 'Do you sign NDAs?', a: 'Yes, we\'re happy to sign NDAs before discussing project details. Your ideas and business information are kept strictly confidential.' },
];

function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="py-20 container mx-auto max-w-3xl px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-12"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-4">
          ❓ Common Questions
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Frequently Asked Questions</h2>
        <p className="text-slate-400">Everything you need to know before working together.</p>
      </motion.div>
      <div className="space-y-3">
        {FAQS.map((faq, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="rounded-xl border border-white/10 bg-slate-900/60 backdrop-blur-sm overflow-hidden"
          >
            <button
              className="w-full flex items-center justify-between p-5 text-left"
              onClick={() => setOpen(open === i ? null : i)}
            >
              <span className="font-medium text-white text-sm">{faq.q}</span>
              {open === i
                ? <ChevronUp className="size-4 text-violet-400 shrink-0" />
                : <ChevronDown className="size-4 text-slate-500 shrink-0" />}
            </button>
            <AnimatePresence>
              {open === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm text-slate-400 leading-relaxed">{faq.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

interface ServicesPageClientProps {
  initialServices: ServiceItem[];
}

export default function ServicesPageClient({ initialServices }: ServicesPageClientProps) {
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showPopularOnly, setShowPopularOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set(services.map(s => s.category).filter(Boolean));
    return ['All', ...cats];
  }, [services]);

  const filtered = useMemo(() => {
    return services
      .filter(s => s.status === 'published' || !s.status)
      .filter(s => {
        const q = search.toLowerCase();
        return !q || s.title.toLowerCase().includes(q) || (s.shortDescription || s.description).toLowerCase().includes(q);
      })
      .filter(s => !selectedCategory || selectedCategory === 'All' || s.category === selectedCategory)
      .filter(s => !showPopularOnly || s.isPopular || s.popular);
  }, [services, search, selectedCategory, showPopularOnly]);

  // Floating particles bg
  const particles = Array.from({ length: 20 }, (_, i) => i);

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-slate-950 to-cyan-950/20" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-600/8 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-7xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-sm font-medium mb-6">
              <Sparkles className="size-4" />
              Premium Development Services
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight mb-6 leading-tight">
              Services That{' '}
              <span className="bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent">
                Deliver Results
              </span>
            </h1>
            <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Enterprise-grade development solutions tailored to your needs. From concept to deployment — I deliver quality that speaks for itself.
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-slate-500" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search services..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 backdrop-blur-sm text-base transition-all"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  <X className="size-4" />
                </button>
              )}
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap justify-center gap-6 sm:gap-10 mt-12"
          >
            {[
              { icon: '⚡', value: '95+', label: 'Lighthouse Score' },
              { icon: '📱', value: '100%', label: 'Mobile First' },
              { icon: '🔍', value: 'A+', label: 'SEO Grade' },
              { icon: '🚀', value: '50+', label: 'Projects Delivered' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl mb-1">{stat.icon}</div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-xs text-slate-500">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <div className="sticky top-16 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="container mx-auto max-w-7xl px-4 py-3">
          <div className="flex items-center gap-3 overflow-x-auto scrollbar-none">
            {/* Category pills */}
            <div className="flex gap-2 flex-nowrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === 'All' ? '' : cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                    (cat === 'All' && !selectedCategory) || selectedCategory === cat
                      ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/25'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-2 shrink-0">
              <button
                onClick={() => setShowPopularOnly(!showPopularOnly)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  showPopularOnly
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10'
                }`}
              >
                <Star className="size-3" /> Popular
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <section className="relative py-16 px-4">
        <div className="container mx-auto max-w-7xl">
          <AnimatePresence>
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24"
              >
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-white mb-2">No services found</h3>
                <p className="text-slate-400 mb-6">Try adjusting your filters or search query.</p>
                <Button onClick={() => { setSearch(''); setSelectedCategory(''); setShowPopularOnly(false); }}
                  className="bg-violet-600 hover:bg-violet-700 text-white">
                  Clear Filters
                </Button>
              </motion.div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {filtered.map((service, i) => (
                  <ServiceCard key={service.id} service={service} index={i} />
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* FAQ */}
      <FAQSection />

      {/* CTA */}
      <section className="relative py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-cyan-600/10 to-pink-600/20" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(139,92,246,0.15)_0%,_transparent_70%)]" />
            <div className="absolute inset-[1px] rounded-3xl bg-slate-900/80 backdrop-blur-sm" />
            <div className="absolute inset-0 border border-violet-500/20 rounded-3xl" />

            <div className="relative p-8 sm:p-12 text-center">
              <div className="text-5xl mb-4">🚀</div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to Build Something Amazing?
              </h2>
              <p className="text-slate-400 max-w-xl mx-auto mb-8 text-lg">
                Let&apos;s turn your vision into reality. Book a free 30-minute discovery call and get a detailed project proposal.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/contact">
                  <Button className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:shadow-xl hover:shadow-violet-500/30 hover:scale-105 transition-all px-8 py-6 text-base font-semibold rounded-xl">
                    <MessageSquare className="size-5 mr-2" /> Start a Project
                  </Button>
                </Link>
                <a href="https://wa.me/" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10 text-white px-8 py-6 text-base rounded-xl">
                    <Phone className="size-5 mr-2" /> WhatsApp Me
                  </Button>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Floating buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <motion.a
          href="https://wa.me/"
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 }}
          className="size-12 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30 transition-all hover:scale-110"
        >
          <span className="text-xl">💬</span>
        </motion.a>
        <motion.button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2 }}
          className="size-12 rounded-full bg-violet-600 hover:bg-violet-700 flex items-center justify-center shadow-lg shadow-violet-500/30 transition-all hover:scale-110"
        >
          <ChevronUp className="size-5 text-white" />
        </motion.button>
      </div>
    </div>
  );
}
