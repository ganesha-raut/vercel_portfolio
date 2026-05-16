'use client';

import { techStack as fallbackTechStack } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';

export default function TechStackSlider() {
  const portfolioData = usePortfolio();
  const techStack = portfolioData?.techStack || fallbackTechStack;
  // Double the items for seamless infinite scroll
  const doubledTech = [...techStack, ...techStack];

  return (
    <section className="py-12 overflow-hidden bg-background dark:bg-black">
      <div className="container mx-auto mb-6">
        <h2 className="text-center text-2xl font-bold md:text-3xl">
          Technologies I Work With
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-muted-foreground">
          A curated collection of tools and frameworks I use to build modern,
          scalable applications
        </p>
      </div>

      {/* First row — scrolls left */}
      <div className="relative mb-4">
        {/* Gradient fade edges */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-l from-background to-transparent" />

        <div className="flex animate-slide-left">
          {doubledTech.map((tech, i) => (
            <div
              key={`row1-${i}`}
              className="glass-card mx-3 flex-shrink-0 rounded-xl px-5 py-3 flex items-center gap-3"
            >
              <span className="text-2xl">{tech.icon}</span>
              <span className="whitespace-nowrap font-medium">{tech.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Second row — scrolls right (reverse) for visual interest */}
      <div className="relative">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 z-10 w-20 bg-gradient-to-l from-background to-transparent" />

        <div className="flex animate-slide-left" style={{ animationDirection: 'reverse', animationDuration: '35s' }}>
          {[...doubledTech].reverse().map((tech, i) => (
            <div
              key={`row2-${i}`}
              className="glass-card mx-3 flex-shrink-0 rounded-xl px-5 py-3 flex items-center gap-3"
            >
              <span className="text-2xl">{tech.icon}</span>
              <span className="whitespace-nowrap font-medium">{tech.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
