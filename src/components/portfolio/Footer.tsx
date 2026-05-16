'use client';

import { useState } from 'react';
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
} from 'lucide-react';
import { personalInfo as fallbackPersonalInfo, navItems, services as fallbackServices } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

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
    hoverText: 'hover:text-purple-400',
    hoverBg: 'hover:bg-purple-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.25)]',
  },
  linkedin: {
    icon: Linkedin,
    hoverBorder: 'hover:border-cyan-500/60',
    hoverText: 'hover:text-cyan-400',
    hoverBg: 'hover:bg-cyan-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.25)]',
  },
  twitter: {
    icon: Twitter,
    hoverBorder: 'hover:border-pink-500/60',
    hoverText: 'hover:text-pink-400',
    hoverBg: 'hover:bg-pink-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.25)]',
  },
  youtube: {
    icon: Youtube,
    hoverBorder: 'hover:border-red-500/60',
    hoverText: 'hover:text-red-400',
    hoverBg: 'hover:bg-red-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(239,68,68,0.25)]',
  },
  instagram: {
    icon: Instagram,
    hoverBorder: 'hover:border-pink-500/60',
    hoverText: 'hover:text-pink-400',
    hoverBg: 'hover:bg-pink-500/10',
    shadow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.25)]',
  },
};

export default function Footer() {
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || fallbackPersonalInfo;
  const servicesData = portfolioData?.services || fallbackServices;
  const socialLinksData = portfolioData?.socialLinks || [];
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast({
        title: 'Email required',
        description: 'Please enter your email address.',
        variant: 'destructive',
      });
      return;
    }
    setSubscribing(true);
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        toast({
          title: 'Subscribed!',
          description: "You've been added to the newsletter.",
        });
        setEmail('');
      } else {
        toast({
          title: 'Something went wrong',
          description: 'Please try again later.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'Network error',
        description: 'Please check your connection and try again.',
        variant: 'destructive',
      });
    } finally {
      setSubscribing(false);
    }
  };

  // Build social links - use API data if available, otherwise fallback
  const socialLinks =
    socialLinksData.length > 0
      ? socialLinksData.map((link) => {
          const mapping = socialIconMap[link.platform.toLowerCase()];
          return {
            href: link.url,
            label: link.platform,
            icon: mapping?.icon || Globe,
            hoverBorder: mapping?.hoverBorder || 'hover:border-purple-500/60',
            hoverText: mapping?.hoverText || 'hover:text-purple-400',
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
            hoverText: 'hover:text-purple-400',
            hoverBg: 'hover:bg-purple-500/10',
            shadow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.25)]',
          },
          {
            href: personalInfo.social.linkedin,
            label: 'LinkedIn',
            icon: Linkedin,
            hoverBorder: 'hover:border-cyan-500/60',
            hoverText: 'hover:text-cyan-400',
            hoverBg: 'hover:bg-cyan-500/10',
            shadow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.25)]',
          },
          {
            href: personalInfo.social.twitter,
            label: 'Twitter',
            icon: Twitter,
            hoverBorder: 'hover:border-pink-500/60',
            hoverText: 'hover:text-pink-400',
            hoverBg: 'hover:bg-pink-500/10',
            shadow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.25)]',
          },
        ];

  return (
    <footer className="mt-auto">
      {/* Gradient top border */}
      <div className="h-px bg-gradient-to-r from-violet-500/20 via-cyan-500/20 to-pink-500/20" />

      <div className="bg-card/60 backdrop-blur-xl border-t-0">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          {/* Main grid - 1 col mobile, 2 cols tablet, 4 cols desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* ─── Brand Column ─── */}
            <div className="sm:col-span-2 lg:col-span-1">
              {/* Logo + Name */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-cyan-500 to-pink-500 shadow-lg">
                  <Code2 className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400 bg-clip-text text-transparent">
                  {personalInfo.name}
                </span>
              </div>

              {/* Tagline */}
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {personalInfo.tagline}
              </p>

              {/* Available for work status */}
              <div className="flex items-center gap-2 mb-6">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                </span>
                <span className="text-sm font-medium text-emerald-500">
                  Available for work
                </span>
              </div>

              {/* Newsletter */}
              <div>
                <h4 className="text-sm font-semibold mb-3 text-foreground">
                  Stay Updated
                </h4>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 text-sm bg-background/50 border-border/50 focus:border-violet-500/50"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={subscribing}
                    className="h-9 px-3 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white border-0 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            </div>

            {/* ─── Quick Links Column ─── */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">
                Quick Links
              </h4>
              <div className="h-0.5 w-8 bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full mb-4" />
              <nav className="flex flex-col gap-2.5">
                {navItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/40 group-hover:bg-violet-500 transition-colors" />
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            {/* ─── Services Column ─── */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">
                Services
              </h4>
              <div className="h-0.5 w-8 bg-gradient-to-r from-cyan-500 to-pink-500 rounded-full mb-4" />
              <nav className="flex flex-col gap-2.5">
                {servicesData.slice(0, 6).map((service) => (
                  <a
                    key={service.id}
                    href="#services"
                    className="group flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/40 group-hover:bg-cyan-500 transition-colors" />
                    {service.title}
                  </a>
                ))}
              </nav>
            </div>

            {/* ─── Contact Info Column ─── */}
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">
                Get in Touch
              </h4>
              <div className="h-0.5 w-8 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full mb-4" />

              <div className="flex flex-col gap-3 mb-6">
                <a
                  href={`mailto:${personalInfo.email}`}
                  className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 bg-background/50 group-hover:border-violet-500/40 group-hover:text-violet-400 transition-all">
                    <Mail className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{personalInfo.email}</span>
                </a>

                {personalInfo.phone && (
                  <a
                    href={`tel:${personalInfo.phone}`}
                    className="group flex items-center gap-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 bg-background/50 group-hover:border-cyan-500/40 group-hover:text-cyan-400 transition-all">
                      <Phone className="h-3.5 w-3.5" />
                    </span>
                    <span>{personalInfo.phone}</span>
                  </a>
                )}

                <div className="group flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border/50 bg-background/50 group-hover:border-pink-500/40 group-hover:text-pink-400 transition-all">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <span>{personalInfo.location}</span>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex flex-wrap gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border border-border/50 bg-background/50 text-muted-foreground transition-all duration-200 ${link.hoverBorder} ${link.hoverText} ${link.hoverBg} ${link.shadow}`}
                  >
                    <link.icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ─── Bottom Bar ─── */}
        <div className="border-t border-border/30">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground text-center sm:text-left">
              &copy; {new Date().getFullYear()} {personalInfo.name}. Built with{' '}
              <Heart className="inline h-3 w-3 text-pink-500 fill-pink-500" /> and AI
            </p>

            <button
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="group flex h-9 w-9 items-center justify-center rounded-lg border border-border/50 bg-background/50 text-muted-foreground transition-all duration-200 hover:border-violet-500/50 hover:text-violet-400 hover:bg-violet-500/10 hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]"
            >
              <ArrowUp className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
