'use client';

import { Github, Linkedin, Twitter, Heart, ArrowUp, Globe, ExternalLink } from 'lucide-react';
import { personalInfo as fallbackPersonalInfo, navItems } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';

const socialIconMap: Record<string, { icon: React.ComponentType<{ className?: string }>; hoverBorder: string; hoverText: string; shadow: string }> = {
  github: { icon: Github, hoverBorder: 'hover:border-purple-500/50', hoverText: 'hover:text-purple-400', shadow: 'hover:shadow-[0_0_15px_rgba(139,92,246,0.2)]' },
  linkedin: { icon: Linkedin, hoverBorder: 'hover:border-cyan-500/50', hoverText: 'hover:text-cyan-400', shadow: 'hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]' },
  twitter: { icon: Twitter, hoverBorder: 'hover:border-pink-500/50', hoverText: 'hover:text-pink-400', shadow: 'hover:shadow-[0_0_15px_rgba(236,72,153,0.2)]' },
  youtube: { icon: ExternalLink, hoverBorder: 'hover:border-red-500/50', hoverText: 'hover:text-red-400', shadow: 'hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]' },
  instagram: { icon: ExternalLink, hoverBorder: 'hover:border-pink-500/50', hoverText: 'hover:text-pink-400', shadow: 'hover:shadow-[0_0_15px_rgba(236,72,153,0.2)]' },
};

export default function Footer() {
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || fallbackPersonalInfo;
  const socialLinksData = portfolioData?.socialLinks || [];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Build social links - use API data if available, otherwise fallback
  const socialLinks = socialLinksData.length > 0
    ? socialLinksData.map(link => {
        const mapping = socialIconMap[link.platform.toLowerCase()];
        return {
          href: link.url,
          label: link.platform,
          icon: mapping?.icon || Globe,
          hoverBorder: mapping?.hoverBorder || 'hover:border-purple-500/50',
          hoverText: mapping?.hoverText || 'hover:text-purple-400',
          shadow: mapping?.shadow || 'hover:shadow-[0_0_15px_rgba(139,92,246,0.2)]',
        };
      })
    : [
        { href: personalInfo.social.github, label: 'GitHub', icon: Github, hoverBorder: 'hover:border-purple-500/50', hoverText: 'hover:text-purple-400', shadow: 'hover:shadow-[0_0_15px_rgba(139,92,246,0.2)]' },
        { href: personalInfo.social.linkedin, label: 'LinkedIn', icon: Linkedin, hoverBorder: 'hover:border-cyan-500/50', hoverText: 'hover:text-cyan-400', shadow: 'hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]' },
        { href: personalInfo.social.twitter, label: 'Twitter', icon: Twitter, hoverBorder: 'hover:border-pink-500/50', hoverText: 'hover:text-pink-400', shadow: 'hover:shadow-[0_0_15px_rgba(236,72,153,0.2)]' },
      ];

  return (
    <footer className="mt-auto border-t border-border/50 bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand column */}
          <div>
            <h3 className="text-xl font-bold gradient-text">
              {personalInfo.name}
            </h3>
            <p className="mt-2 text-muted-foreground">{personalInfo.tagline}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {personalInfo.location} &middot; {personalInfo.status}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="mb-4 font-semibold">Quick Links</h4>
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Social / Connect */}
          <div>
            <h4 className="mb-4 font-semibold">Connect</h4>
            <div className="flex gap-4">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border border-border/50 text-muted-foreground transition-all ${link.hoverBorder} ${link.hoverText} ${link.shadow}`}
                >
                  <link.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {personalInfo.email}
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center gap-4 border-t border-border/50 pt-4 sm:flex-row sm:justify-between">
          <p className="text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} {personalInfo.name}. Built with{' '}
            <Heart className="inline h-3 w-3 text-pink-500" /> and AI
          </p>
          <button
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border/50 text-muted-foreground transition-all hover:border-purple-500/50 hover:text-purple-400"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
