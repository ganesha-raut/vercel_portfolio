'use client';

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { motion, useMotionValue, useSpring, useInView } from 'framer-motion';
import { ArrowDown, Mail, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { TechIcon } from '@/components/portfolio/TechIcons';
import { FormattedNameSplit } from '@/components/FormattedName';



// ─── Particle Canvas ───────────────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let canvasRect = canvas.getBoundingClientRect();

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      canvasRect = canvas.getBoundingClientRect();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize particles
    const particleCount = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000));
    particlesRef.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 0.5,
    }));

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX - canvasRect.left, y: e.clientY - canvasRect.top };
    };
    const handleMouseLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const connectionDistance = 120;

    // Helper to read CSS variables for particle colors
    const getParticleColors = () => {
      const style = getComputedStyle(document.documentElement);
      const particleColor = style.getPropertyValue('--particle-color').trim() || 'rgba(139, 92, 246, 0.4)';
      const lineColor = style.getPropertyValue('--particle-line-color').trim() || 'rgba(139, 92, 246, 0.15)';
      return { particleColor, lineColorBase: lineColor.replace(/[\d.]+\)$/, '') };
    };

    const cachedColors = getParticleColors();

    let inView = true;

    const animate = () => {
      if (!inView) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const { particleColor, lineColorBase } = cachedColors;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Mouse repulsion
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150 && mouse.x > -500) {
          const force = (150 - dist) / 150;
          p.vx -= (dx / dist) * force * 0.02;
          p.vy -= (dy / dist) * force * 0.02;
        }

        // Update position
        p.x += p.vx;
        p.y += p.vy;

        // Damping
        p.vx *= 0.99;
        p.vy *= 0.99;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        p.x = Math.max(0, Math.min(canvas.width, p.x));
        p.y = Math.max(0, Math.min(canvas.height, p.y));

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = particleColor;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const ddx = p.x - p2.x;
          const ddy = p.y - p2.y;
          const distance = Math.sqrt(ddx * ddx + ddy * ddy);

          if (distance < connectionDistance) {
            const opacity = (1 - distance / connectionDistance) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `${lineColorBase}${opacity})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    // IntersectionObserver to pause/resume animation loop
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          cancelAnimationFrame(animationRef.current);
          animationRef.current = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(animationRef.current);
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      observer.disconnect();
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="particle-canvas"
      aria-hidden="true"
    />
  );
}

// Code animation removed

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
          // Typing
          setDisplayText(currentText.slice(0, displayText.length + 1));

          if (displayText.length + 1 === currentText.length) {
            // Finished typing, pause then start deleting
            setTimeout(() => setIsDeleting(true), pauseDuration);
          }
        } else {
          // Deleting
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

      // Ease out cubic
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
        <motion.div
          key={i}
          className="absolute hidden lg:flex items-center justify-center w-10 h-10 rounded-xl glass-card"
          style={{
            left: positions[i]?.left,
            top: positions[i]?.top,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{
            opacity: [0, 0.4, 0.4, 0],
            scale: [0.5, 1, 1, 0.5],
          }}
          transition={{
            duration: 10,
            delay: 2 + i * 1.5,
            repeat: Infinity,
            repeatDelay: 5,
            ease: 'easeInOut',
          }}
        >
          <TechIcon name={tech.name} size={20} fallback={tech.icon} />
        </motion.div>
      ))}
    </div>
  );
}

// ─── Main Hero Section ─────────────────────────────────────────────

interface HeroSectionProps {
  onNavigate: (section: string) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const { personalInfo, typingTexts, techStack, stats } = usePortfolio();
  const typedText = useTypingEffect(typingTexts);
  const containerRef = useRef<HTMLElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  // Load Lottie script dynamically on mount to prevent wasteful global preloading and console warnings
  useEffect(() => {
    const scriptId = 'lottie-wc-script';
    if (typeof window !== 'undefined' && !document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'module';
      script.src = 'https://unpkg.com/@lottiefiles/dotlottie-wc@0.7.1/dist/dotlottie-wc.js';
      script.crossOrigin = 'anonymous';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  // Mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const parallaxX = useSpring(mouseX, { stiffness: 30, damping: 15 });
  const parallaxY = useSpring(mouseY, { stiffness: 30, damping: 15 });

  const handleMouseEnter = useCallback(() => {
    rectRef.current = containerRef.current?.getBoundingClientRect() || null;
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      let rect = rectRef.current;
      if (!rect) {
        rect = containerRef.current?.getBoundingClientRect() || null;
        rectRef.current = rect;
      }
      if (!rect) return;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      // Scale down the movement for subtle parallax
      mouseX.set(((e.clientX - rect.left - centerX) / centerX) * 10);
      mouseY.set(((e.clientY - rect.top - centerY) / centerY) * 10);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    rectRef.current = null;
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  return (
    <section
      id="home"
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-background dark:bg-black"
    >
      <ParticleCanvas />

      {/* Main Content - Two Column Layout */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 w-full py-24 lg:py-0">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
          {/* Left Side - Text Content */}
          <div className="flex-1 lg:max-w-[60%] text-center lg:text-left">
            {/* Availability Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex justify-center lg:justify-start mb-8"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm text-foreground/90 hover:text-foreground group cursor-default">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                <span>{personalInfo.availability}</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </motion.div>

            {/* Name with gradient text */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
            >
              <motion.span
                style={{ x: parallaxX, y: parallaxY }}
                className="inline-block"
              >
                <span className="gradient-text">Hi, I&apos;m</span>{' '}
                <FormattedNameSplit 
                  name={personalInfo.name}
                  variant="glowing"
                  firstNameClassName="text-4xl sm:text-5xl md:text-6xl lg:text-7xl"
                  lastNameClassName="text-4xl sm:text-5xl md:text-6xl lg:text-7xl dark:text-white text-foreground"
                />
              </motion.span>
            </motion.h1>

            {/* Typing Effect Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-foreground/90 mb-6 h-10 sm:h-12 md:h-14 flex items-center justify-center lg:justify-start"
            >
              <span className="mr-2 text-violet-500 dark:text-violet-400">{'>'}</span>
              <span>{typedText}</span>
              <span className="typing-cursor ml-0.5 text-cyan-500 dark:text-cyan-400 font-light">|</span>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.8 }}
              className="max-w-2xl mx-auto lg:mx-0 text-base sm:text-lg text-muted-foreground mb-10 leading-relaxed"
            >
              {personalInfo.bio}
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.0 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-12"
            >
              <Button
                onClick={() => onNavigate('projects')}
                size="lg"
                className="group relative px-8 py-6 text-base font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white rounded-xl shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all duration-300 hover:scale-105 neon-border overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  View My Work
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </span>
              </Button>

              <Button
                onClick={() => onNavigate('contact')}
                size="lg"
                variant="outline"
                className="group px-8 py-6 text-base font-semibold glass-card text-foreground border-border hover:border-foreground/30 rounded-xl transition-all duration-300 hover:scale-105"
              >
                <span className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Get In Touch
                </span>
              </Button>
            </motion.div>

            {/* Stats Counter Row */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 max-w-4xl mx-auto lg:mx-0"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 1.3 + index * 0.1 }}
                  className="glass-card rounded-xl p-3 text-center group"
                >
                  <div className="text-xl sm:text-2xl font-bold gradient-text mb-0.5">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs text-muted-foreground group-hover:text-foreground/80 transition-colors">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Right Side - Lottie Animation */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="flex-1 lg:max-w-[45%] w-full flex items-center justify-center mt-10 lg:mt-0"
          >
            <div className="relative w-full max-w-[100vw] aspect-square sm:aspect-auto sm:h-[450px] lg:h-[700px] flex items-center justify-center overflow-visible">
              {/* @ts-ignore Custom Web Component not in standard JSX types */}
              <dotlottie-wc 
                src="https://lottie.host/aa1f771b-11ee-47f5-91eb-3c9b22ecc691/r99gRzGPxV.lottie" 
                speed="1" 
                style={{ width: '100%', height: '100%', transform: 'scale(1.2)' }} 
                mode="forward" 
                loop 
                autoplay
              ></dotlottie-wc>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Floating Tech Icons - client-only to avoid hydration mismatch */}
      <FloatingTechIcons techStack={techStack} />

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/60 hover:text-muted-foreground transition-colors cursor-pointer"
        onClick={() => onNavigate('about')}
      >
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="w-4 h-4" />
        </motion.div>
      </motion.div>
    </section>
  );
}
