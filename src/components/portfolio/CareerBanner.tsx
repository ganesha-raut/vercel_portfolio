'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { Briefcase, ArrowRight, Sparkles } from 'lucide-react';

interface CareerBannerProps {
  onNavigate?: (section: string) => void;
}

export default function CareerBanner({ onNavigate }: CareerBannerProps) {
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || { name: '', title: '', status: '', availability: '', social: { github: '', linkedin: '', twitter: '' } };

  return (
    <section className="relative py-16 overflow-hidden">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7 }}
          className="relative rounded-2xl overflow-hidden"
        >
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-600 opacity-90" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cGF0aCBkPSJNLTEwIDMwaDYwdi0yMGgtNjB6IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCBmaWxsPSJ1cmwoI2EpIiB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIi8+PC9zdmc+')] opacity-50" />

          {/* Floating decorations */}
          <div className="absolute top-4 right-8 text-4xl opacity-20 animate-float">🚀</div>
          <div className="absolute bottom-4 left-8 text-3xl opacity-20 animate-float-delayed">✨</div>

          {/* Content */}
          <div className="relative z-10 px-6 py-10 md:px-12 md:py-14 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center md:text-left">
              <div className="hidden md:flex w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm items-center justify-center shrink-0">
                <Briefcase className="w-8 h-8 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                  <Sparkles className="w-5 h-5 text-yellow-300" />
                  <span className="text-white/80 text-sm font-medium uppercase tracking-wider">Available Now</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                  {personalInfo.status}
                </h3>
                <p className="text-white/70 text-sm md:text-base max-w-lg">
                  Looking for Full Stack, AI, and Software Development roles. Let&apos;s build something amazing together.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="bg-white text-violet-700 hover:bg-white/90 font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group"
                onClick={() => {
                  if (onNavigate) {
                    onNavigate('contact');
                  } else {
                    const el = document.getElementById('contact');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Hire Me
                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 hover:border-white/50 rounded-xl transition-all duration-300"
                onClick={() => {
                  if (onNavigate) {
                    onNavigate('projects');
                  } else {
                    const el = document.getElementById('projects');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                View My Work
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
