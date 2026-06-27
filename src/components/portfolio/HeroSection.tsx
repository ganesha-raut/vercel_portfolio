'use client';

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { LazyMotion, domAnimation, m, useInView } from 'framer-motion';
import { ArrowDown, Mail, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { TechIcon } from '@/components/portfolio/TechIcons';
import { FormattedNameSplit } from '@/components/FormattedName';
import dynamic from 'next/dynamic';
import Link from 'next/link';

// Lazy-load Lottie (559ms bootup saved)
const DotLottieReact = dynamic(
  () => import('@lottiefiles/dotlottie-react').then(mod => ({ default: mod.DotLottieReact })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full rounded-full bg-gradient-to-br from-violet-500/10 to-cyan-500/10 animate-pulse" />
    ),
  }
);

// ─── Typing Effect Hook ────────────────────────────────────────────

function useTypingEffect(texts: string[], typingSpeed = 80, deletingSpeed = 40, pauseDuration = 2000) {
  const [displayText, setDisplayText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!texts || texts.length === 0) return;
    const currentText = texts[textIndex] || '';
    if (!currentText) return;

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          setDisplayText(currentText.slice(0, displayText.length + 1));
          if (displayText.length + 1 === currentText.length) {
            setTimeout(() => setIsDeleting(true), pauseDuration);
          }
        } else {
          setDisplayText(currentText.slice(0, displayText.length - 1));
          if (displayText.length - 1 === 0) {
            setIsDeleting(false);
            setTextIndex((prev) => (prev + 1) % texts.length);
          }
        }
      },
      isDeleting ? deletingSpeed : typingSpeed
    );

    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, textIndex, texts, typingSpeed, deletingSpeed, pauseDuration]);

  return displayText;
}

// ─── Counter Animation ─────────────────────────────────────────────

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const duration = 2000;
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      start = Math.floor(eased * value);
      setCount(start);
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

// ─── Floating Tech Icons (client-only to avoid hydration mismatch) ──

function FloatingTechIcons({ techStack }: { techStack: Array<{ name: string; icon: string }> }) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) return null;

  const positions = [
    { left: '76%', top: '66%' },
    { left: '30%', top: '78%' },
    { left: '12%', top: '40%' },
    { left: '43%', top: '9%' },
    { left: '84%', top: '31%' },
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {techStack.slice(0, 5).map((tech, i) => (
        <div
          key={i}
          className="absolute hidden lg:flex items-center justify-center w-10 h-10 rounded-xl glass-card floating-icon"
          style={{
            left: positions[i]?.left,
            top: positions[i]?.top,
            animationDelay: `${2 + i * 1.5}s`,
          }}
        >
          <TechIcon name={tech.name} size={20} fallback={tech.icon} />
        </div>
      ))}
    </div>
  );
}

// ─── Main Hero Section ─────────────────────────────────────────────

interface HeroSectionProps {
  onNavigate?: (section: string) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const { personalInfo, typingTexts, techStack, stats } = usePortfolio();
  const typedText = useTypingEffect(typingTexts);
  const containerRef = useRef<HTMLElement>(null);

  return (
    <LazyMotion features={domAnimation}>
      <section
        id="home"
        ref={containerRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background dark:bg-black"
      >

        {/* Glowing neon synthwave mountain backdrop */}
        <div className="absolute bottom-0 left-0 right-0 w-full pointer-events-none z-0 overflow-hidden h-40 sm:h-60 opacity-60 dark:opacity-80">
          <svg viewBox="0 0 1440 320" className="w-full h-full min-w-[1000px] select-none" preserveAspectRatio="none">
            <defs>
              <linearGradient id="glow-grad-1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.02" />
                <stop offset="30%" stopColor="#06b6d4" stopOpacity="0.12" />
                <stop offset="70%" stopColor="#ec4899" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="glow-line-1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.05" />
                <stop offset="30%" stopColor="#06b6d4" stopOpacity="0.7" />
                <stop offset="70%" stopColor="#ec4899" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.05" />
              </linearGradient>
              <linearGradient id="glow-line-2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0" />
                <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Synthwave Mountains */}
            <path
              d="M0,220 L120,180 L240,240 L360,160 L480,260 L600,190 L720,250 L840,170 L960,230 L1080,180 L1200,240 L1320,150 L1440,200 L1440,320 L0,320 Z"
              fill="url(#glow-grad-1)"
            />
            <path
              d="M0,220 L120,180 L240,240 L360,160 L480,260 L600,190 L720,250 L840,170 L960,230 L1080,180 L1200,240 L1320,150 L1440,200"
              fill="none"
              stroke="url(#glow-line-1)"
              strokeWidth="2"
            />
            <path
              d="M0,260 L180,220 L360,280 L540,200 L720,270 L900,210 L1080,260 L1260,190 L1440,250 L1440,320 L0,320 Z"
              fill="rgba(139, 92, 246, 0.01)"
            />
            <path
              d="M0,260 L180,220 L360,280 L540,200 L720,270 L900,210 L1080,260 L1260,190 L1440,250"
              fill="none"
              stroke="url(#glow-line-2)"
              strokeWidth="1.2"
            />
            {/* Cyber grid lines */}
            <line x1="720" y1="250" x2="320" y2="320" stroke="rgba(139, 92, 246, 0.08)" strokeWidth="1" />
            <line x1="720" y1="250" x2="520" y2="320" stroke="rgba(139, 92, 246, 0.12)" strokeWidth="1" />
            <line x1="720" y1="250" x2="720" y2="320" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="1" />
            <line x1="720" y1="250" x2="920" y2="320" stroke="rgba(236, 72, 153, 0.12)" strokeWidth="1" />
            <line x1="720" y1="250" x2="1120" y2="320" stroke="rgba(236, 72, 153, 0.08)" strokeWidth="1" />
          </svg>
        </div>

        {/* Main Content - Two Column Layout */}
        <div className="relative z-10 container mx-auto px-4 sm:px-6 w-full py-24 lg:py-0">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            {/* Left Side - Text Content */}
            <div className="flex-1 lg:max-w-[60%] text-center lg:text-left">
              {/* Availability Badge — render instantly, animate with CSS */}
              <div className="flex justify-center lg:justify-start mb-8 hero-fade-in" style={{ animationDelay: '0.1s' }}>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-foreground/90 hover:text-foreground group cursor-default">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                  </span>
                  <span>{personalInfo.availability}</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>

              {/* Name with gradient text — NO animation delay, render immediately for LCP */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 hero-fade-in" style={{ animationDelay: '0.15s' }}>
                <span className="inline-block">
                  <span className="gradient-text">Hi, I&apos;m</span>{' '}
                  <FormattedNameSplit 
                    name={personalInfo.name}
                    variant="glowing"
                    firstNameClassName="text-4xl sm:text-5xl md:text-6xl lg:text-7xl"
                    lastNameClassName="text-4xl sm:text-5xl md:text-6xl lg:text-7xl dark:text-white text-foreground"
                  />
                </span>
              </h1>

              {/* Typing Effect Subtitle */}
              <div className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground/90 mb-6 h-10 sm:h-12 md:h-14 flex items-center justify-center lg:justify-start hero-fade-in" style={{ animationDelay: '0.2s' }}>
                <span className="mr-2 text-violet-500 dark:text-violet-400">{'>'}</span>
                <span>{typedText}</span>
                <span className="typing-cursor ml-0.5 text-cyan-500 dark:text-cyan-400 font-light">|</span>
              </div>

              {/* Description */}
              <p className="max-w-2xl mx-auto lg:mx-0 text-base sm:text-lg text-muted-foreground mb-10 leading-relaxed hero-fade-in" style={{ animationDelay: '0.25s' }}>
                {personalInfo.bio}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-12 hero-fade-in" style={{ animationDelay: '0.3s' }}>
                <Button
                  asChild
                  size="lg"
                  className="group relative px-8 py-6 text-base font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-xl shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all duration-300 hover:scale-105 neon-border overflow-hidden w-full sm:w-auto cursor-pointer"
                >
                  <Link href="/projects" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}>
                    View My Work
                    <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                  </Link>
                </Button>

                <Button
                  onClick={() => {
                    const event = new CustomEvent('trigger-booking', {
                      detail: { serviceId: '', serviceName: 'General Consultation' }
                    });
                    window.dispatchEvent(event);
                  }}
                  size="lg"
                  className="group relative px-8 py-6 text-base font-semibold bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 hover:scale-105 neon-border overflow-hidden w-full sm:w-auto cursor-pointer"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Book Appointment
                  </span>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="group px-8 py-6 text-base font-semibold glass-card text-foreground border-border hover:border-foreground/30 rounded-xl transition-all duration-300 hover:scale-105 w-full sm:w-auto cursor-pointer"
                >
                  <Link href="/contact" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}>
                    <Mail className="w-4 h-4" />
                    Get In Touch
                  </Link>
                </Button>
              </div>

              {/* Stats Counter Row */}
              <m.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 max-w-4xl mx-auto lg:mx-0"
              >
                {stats.map((stat, index) => (
                  <div
                    key={stat.label}
                    className="glass-card rounded-xl p-3 text-center group hero-fade-in"
                    style={{ animationDelay: `${0.4 + index * 0.08}s` }}
                  >
                    <div className="text-xl sm:text-2xl font-bold gradient-text mb-0.5">
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-xs text-muted-foreground group-hover:text-foreground/80 transition-colors">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </m.div>
            </div>

            {/* Right Side - Lottie Animation (lazy-loaded) */}
            <m.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className="flex-1 lg:max-w-[45%] w-full flex items-center justify-center mt-10 lg:mt-0"
            >
              <div className="relative w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] md:w-[400px] md:h-[400px] lg:w-[450px] lg:h-[450px] xl:w-[500px] xl:h-[500px] flex items-center justify-center overflow-visible mx-auto">
                <DotLottieReact 
                  src="https://lottie.host/b725fef7-da69-4482-bef4-155f17e1537a/9R7mVSkzVV.lottie" 
                  speed={1} 
                  style={{ width: '100%', height: '100%' }} 
                  loop 
                  autoplay
                />
              </div>
            </m.div>
          </div>
        </div>

        {/* Floating Tech Icons - client-only to avoid hydration mismatch */}
        <FloatingTechIcons techStack={techStack} />

        {/* Scroll indicator */}
        <Link
          href="/about"
          onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/60 hover:text-muted-foreground transition-colors cursor-pointer hero-fade-in"
          style={{ animationDelay: '1s' }}
          aria-label="Scroll to About section"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="scroll-bounce">
            <ArrowDown className="w-4 h-4" />
          </div>
        </Link>
      </section>
    </LazyMotion>
  );
}
