'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Github,
  Linkedin,
  Twitter,
  Heart,
  ArrowUp,
  Globe,
  Mail,
  Phone,
  MapPin,
  Code2,
  Send,
  Youtube,
  Instagram,
  Sparkles,
} from 'lucide-react';
import {
  navItems,
} from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { Button } from '@/components/ui/button';
import { WhatsApp } from '@/lib/social-icons';
import { Input } from '@/components/ui/input';
import { API } from '@/lib/api-config';
import { useToast } from '@/hooks/use-toast';
import { FormattedName } from '@/components/FormattedName';

/* ────────────────────────────────────────────
   Social-icon map – platform → icon + colours
   ──────────────────────────────────────────── */
const socialIconMap: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    hoverBorder: string;
    hoverText: string;
    hoverBg: string;
    shadow: string;
  }
> = {
  github: {
    icon: Github,
    hoverBorder: 'hover:border-purple-500/60',
    hoverText: 'hover:text-purple-600 dark:hover:text-purple-400',
    hoverBg: 'hover:bg-purple-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.25)]',
  },
  linkedin: {
    icon: Linkedin,
    hoverBorder: 'hover:border-cyan-500/60',
    hoverText: 'hover:text-cyan-600 dark:hover:text-cyan-400',
    hoverBg: 'hover:bg-cyan-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.25)]',
  },
  twitter: {
    icon: Twitter,
    hoverBorder: 'hover:border-pink-500/60',
    hoverText: 'hover:text-pink-600 dark:hover:text-pink-400',
    hoverBg: 'hover:bg-pink-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.25)]',
  },
  youtube: {
    icon: Youtube,
    hoverBorder: 'hover:border-red-500/60',
    hoverText: 'hover:text-red-600 dark:hover:text-red-400',
    hoverBg: 'hover:bg-red-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.25)]',
  },
  instagram: {
    icon: Instagram,
    hoverBorder: 'hover:border-pink-500/60',
    hoverText: 'hover:text-pink-600 dark:hover:text-pink-400',
    hoverBg: 'hover:bg-pink-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.25)]',
  },
  whatsapp: {
    icon: WhatsApp,
    hoverBorder: 'hover:border-emerald-500/60',
    hoverText: 'hover:text-emerald-600 dark:hover:text-emerald-400',
    hoverBg: 'hover:bg-emerald-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]',
  },
};

/* ────────────────────────────────────────────
   Footer
   ──────────────────────────────────────────── */
export default function Footer() {
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || { name: '', title: '', bio: '', email: '', phone: '', location: '', status: '', availability: '', social: { github: '', linkedin: '', twitter: '' }, tagline: '' };
  const servicesData = portfolioData?.services || [];
  const socialLinksData = portfolioData?.socialLinks || [];
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  /* Show back-to-top after scrolling */
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleServiceClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const section = document.getElementById('services');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
    else window.location.hash = 'services';
  };

  const handleNavClick = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else window.location.hash = id;
  };

  /* Newsletter */
  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({ title: 'Email required', description: 'Please enter your email address.', variant: 'destructive' });
      return;
    }
    setSubscribing(true);
    try {
      const res = await fetch(API.SUBSCRIBE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        toast({ title: 'Subscribed!', description: "You've been added to the newsletter." });
        setEmail('');
      } else {
        toast({ title: 'Something went wrong', description: 'Please try again later.', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Network error', description: 'Please check your connection and try again.', variant: 'destructive' });
    } finally {
      setSubscribing(false);
    }
  };

  /* Social links – API data or fallback */
  const socialLinks =
    socialLinksData.length > 0
      ? socialLinksData.map((link) => {
          const mapping = socialIconMap[link.platform.toLowerCase()];
          return {
            href: link.url,
            label: link.platform,
            icon: mapping?.icon || Globe,
            hoverBorder: mapping?.hoverBorder || 'hover:border-purple-500/60',
            hoverText: mapping?.hoverText || 'hover:text-purple-600 dark:hover:text-purple-400',
            hoverBg: mapping?.hoverBg || 'hover:bg-purple-500/10',
            shadow: mapping?.shadow || 'hover:shadow-[0_0_20px_rgba(139,92,246,0.25)]',
          };
        })
      : [
          {
            href: personalInfo.social.github,
            label: 'GitHub',
            icon: Github,
            hoverBorder: 'hover:border-purple-500/60',
            hoverText: 'hover:text-purple-600 dark:hover:text-purple-400',
            hoverBg: 'hover:bg-purple-500/10',
            shadow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.25)]',
          },
          {
            href: personalInfo.social.linkedin,
            label: 'LinkedIn',
            icon: Linkedin,
            hoverBorder: 'hover:border-cyan-500/60',
            hoverText: 'hover:text-cyan-600 dark:hover:text-cyan-400',
            hoverBg: 'hover:bg-cyan-500/10',
            shadow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.25)]',
          },
          {
            href: personalInfo.social.twitter,
            label: 'Twitter',
            icon: Twitter,
            hoverBorder: 'hover:border-pink-500/60',
            hoverText: 'hover:text-pink-600 dark:hover:text-pink-400',
            hoverBg: 'hover:bg-pink-500/10',
            shadow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.25)]',
          },
        ];

  /* ──────────── Render ──────────── */
  return (
    <footer className="mt-auto relative">
      {/* ── Animated gradient top border with shimmer ── */}
      <div className="relative h-1 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500 via-cyan-500 to-pink-500" />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_3s_ease-in-out_infinite]" />
      </div>

      {/* ── Main footer body ── */}
      <div className="bg-card/70 backdrop-blur-xl">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {/* 5-column grid on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8">

            {/* ═══════ Column 1 – Brand ═══════ */}
            <div className="sm:col-span-2 lg:col-span-1">
              {/* Logo + Name */}
              <div className="flex items-center gap-3 mb-5">
                <div className="relative flex h-11 w-11 items-center justify-center rounded-xl overflow-hidden shadow-lg shadow-violet-500/20 border border-primary/10 bg-background/50">
                  <Image src="/favicon.png" alt="Logo" fill className="object-contain p-0.5" sizes="44px" />
                </div>
                <FormattedName 
                  name={personalInfo.name}
                  size="xl"
                  variant="gradient"
                  className="!text-lg font-bold"
                />
              </div>

              {/* Tagline */}
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 max-w-xs">
                {personalInfo.tagline}
              </p>

              {/* Availability badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 mb-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Available for work
                </span>
              </div>
            </div>

            {/* ═══════ Column 2 – Quick Links ═══════ */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-500 to-cyan-500" />
                Quick Links
              </h3>
              <div className="h-0.5 w-10 bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full mb-5" />
              <nav className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const sectionId = item.href.replace('#', '');
                  const href = sectionId === 'home' ? '/' : `/${sectionId}`;
                  return (
                    <Link
                      key={item.href}
                      href={href}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-all duration-200 hover:text-foreground hover:bg-violet-500/5 dark:hover:bg-violet-500/10"
                    >
                      <span className="h-1 w-1 rounded-full bg-muted-foreground/30 group-hover:bg-violet-500 group-hover:w-1.5 transition-all duration-200" />
                      <span className="transition-transform duration-200 group-hover:translate-x-0.5">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* ═══════ Column 3 – Services ═══════ */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-pink-500" />
                Services
              </h3>
              <div className="h-0.5 w-10 bg-gradient-to-r from-cyan-500 to-pink-500 rounded-full mb-5" />
              <nav className="flex flex-col gap-1">
                {servicesData.slice(0, 6).map((service) => (
                  <Link
                    key={service.id}
                    href={`/services/${service.slug}`}
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                    }}
                    className="group flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-all duration-200 hover:text-foreground hover:bg-cyan-500/5 dark:hover:bg-cyan-500/10"
                  >
                    <span className="text-xs">{service.icon}</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5">{service.title}</span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* ═══════ Column 4 – Contact Info ═══════ */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-pink-500 to-violet-500" />
                Contact
              </h3>
              <div className="h-0.5 w-10 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full mb-5" />
              <div className="flex flex-col gap-3">
                {/* Email */}
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="group flex items-center gap-3 rounded-lg border border-border/40 bg-background/40 p-2.5 text-sm text-muted-foreground transition-all duration-200 hover:border-violet-500/40 hover:bg-violet-500/5 dark:hover:bg-violet-500/10"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/40 bg-background/60 text-violet-600 dark:text-violet-400 group-hover:border-violet-500/50 group-hover:shadow-[0_0_12px_rgba(139,92,246,0.2)] transition-all duration-200">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{personalInfo.email}</span>
                </a>

                {/* Phone */}
                {personalInfo.phone && (
                  <a
                    href={`tel:${personalInfo.phone}`}
                    className="group flex items-center gap-3 rounded-lg border border-border/40 bg-background/40 p-2.5 text-sm text-muted-foreground transition-all duration-200 hover:border-cyan-500/40 hover:bg-cyan-500/5 dark:hover:bg-cyan-500/10"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/40 bg-background/60 text-cyan-600 dark:text-cyan-400 group-hover:border-cyan-500/50 group-hover:shadow-[0_0_12px_rgba(6,182,212,0.2)] transition-all duration-200">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                    <span>{personalInfo.phone}</span>
                  </a>
                )}

                {/* Location */}
                <div className="group flex items-center gap-3 rounded-lg border border-border/40 bg-background/40 p-2.5 text-sm text-muted-foreground transition-all duration-200 hover:border-pink-500/40 hover:bg-pink-500/5 dark:hover:bg-pink-500/10">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border/40 bg-background/60 text-pink-600 dark:text-pink-400 group-hover:border-pink-500/50 group-hover:shadow-[0_0_12px_rgba(236,72,153,0.2)] transition-all duration-200">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <span>{personalInfo.location}</span>
                </div>
              </div>
            </div>

            {/* ═══════ Column 5 – Social + Newsletter ═══════ */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-500 via-cyan-500 to-pink-500" />
                Connect
              </h3>
              <div className="h-0.5 w-10 bg-gradient-to-r from-violet-500 via-cyan-500 to-pink-500 rounded-full mb-5" />

              {/* Social icons */}
              <div className="flex flex-wrap gap-2.5 mb-6">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border border-border/40 bg-background/40 text-muted-foreground transition-all duration-200 ${link.hoverBorder} ${link.hoverText} ${link.hoverBg} ${link.shadow}`}
                  >
                    <link.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>

              {/* Newsletter */}
              <div>
                <h5 className="text-xs font-semibold text-foreground mb-1 flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-violet-600 dark:text-violet-400" />
                  Newsletter
                </h5>
                <p className="text-xs text-muted-foreground mb-3">
                  Get the latest updates &amp; insights.
                </p>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input
                    id="footer-newsletter-email"
                    aria-label="Email address for newsletter"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 text-sm bg-background/50 border-border/50 focus:border-violet-500/50 dark:focus:border-violet-500/50 placeholder:text-muted-foreground/60"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={subscribing}
                    className="h-9 px-3 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white border-0 shrink-0 shadow-md shadow-violet-500/20 hover:shadow-lg hover:shadow-violet-500/30 transition-shadow duration-200"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="border-t border-border/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>&copy; {new Date().getFullYear()} {personalInfo.name || "Ganesha Raut"}. All rights reserved.</span>
              <span className="hidden sm:inline text-border/40">•</span>
              <Link href="/about" className="hover:text-foreground transition-colors">About</Link>
              <span className="text-border/40">•</span>
              <Link href="/contact" className="hover:text-foreground transition-colors">Contact</Link>
              <span className="text-border/40">•</span>
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
              <span className="text-border/40">•</span>
              <Link href="/terms" className="hover:text-foreground transition-colors font-medium">Terms &amp; Conditions</Link>
            </div>

            <button
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="group flex h-9 items-center gap-2 rounded-lg border border-border/40 bg-background/40 px-3 text-sm text-muted-foreground transition-all duration-200 hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-500/10 hover:shadow-[0_0_16px_rgba(139,92,246,0.2)]"
            >
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
              <span className="hidden sm:inline">Back to top</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Floating back-to-top button ── */}
      <button
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className={`fixed bottom-6 right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-cyan-600 to-pink-600 text-white shadow-lg shadow-violet-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-violet-500/40 hover:scale-110 active:scale-95 ${
          showBackToTop ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-5 w-5" />
      </button>

      {/* ── Shimmer keyframes ── */}
      <style jsx>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </footer>
  );
}
