'use client';

import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { motion, useMotionValue, useSpring, useInView } from 'framer-motion';
import { ArrowDown, Mail, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { TechIcon } from '@/components/portfolio/TechIcons';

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
  const mouseRef = useRef({ x: 0, y: 0 });
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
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
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    canvas.parentElement?.addEventListener('mousemove', handleMouseMove);

    const connectionDistance = 120;

    // Helper to read CSS variables for particle colors
    const getParticleColors = () => {
      const style = getComputedStyle(document.documentElement);
      const particleColor = style.getPropertyValue('--particle-color').trim() || 'rgba(139, 92, 246, 0.4)';
      const lineColor = style.getPropertyValue('--particle-line-color').trim() || 'rgba(139, 92, 246, 0.15)';
      return { particleColor, lineColorBase: lineColor.replace(/[\d.]+\)$/, '') };
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const { particleColor, lineColorBase } = getParticleColors();

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Mouse repulsion
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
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

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      canvas.parentElement?.removeEventListener('mousemove', handleMouseMove);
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

// ─── Code Animation Canvas ─────────────────────────────────────────

const codeSnippets = [
  'const developer = {',
  '  name: "Ganesh",',
  '  role: "Full Stack AI Dev",',
  '  skills: ["React", "AI", "Node"],',
  '  passion: "Building the future",',
  '  available: true',
  '};',
  '',
  'async function buildAmazing() {',
  '  const idea = await getInspiration();',
  '  const code = writeCleanCode(idea);',
  '  const result = deploy(code);',
  '  return result; // ✨ Magic!',
  '}',
];

// Syntax highlighting tokens
type TokenType = 'keyword' | 'string' | 'function' | 'comment' | 'operator' | 'property' | 'punctuation' | 'plain';

interface Token {
  text: string;
  type: TokenType;
}

const KEYWORDS = new Set(['const', 'let', 'var', 'function', 'async', 'await', 'return', 'true', 'false', 'new', 'if', 'else', 'for', 'while', 'import', 'export', 'from', 'class', 'extends']);

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = line.length;

  while (i < len) {
    // Whitespace
    if (line[i] === ' ') {
      let start = i;
      while (i < len && line[i] === ' ') i++;
      tokens.push({ text: line.slice(start, i), type: 'plain' });
      continue;
    }

    // Single-line comment
    if (line[i] === '/' && i + 1 < len && line[i + 1] === '/') {
      tokens.push({ text: line.slice(i), type: 'comment' });
      break;
    }

    // String (double quotes)
    if (line[i] === '"') {
      let start = i;
      i++;
      while (i < len && line[i] !== '"') i++;
      if (i < len) i++;
      tokens.push({ text: line.slice(start, i), type: 'string' });
      continue;
    }

    // String (single quotes)
    if (line[i] === "'") {
      let start = i;
      i++;
      while (i < len && line[i] !== "'") i++;
      if (i < len) i++;
      tokens.push({ text: line.slice(start, i), type: 'string' });
      continue;
    }

    // Word (identifier or keyword)
    if (/[a-zA-Z_$]/.test(line[i])) {
      let start = i;
      while (i < len && /[a-zA-Z0-9_$]/.test(line[i])) i++;
      const word = line.slice(start, i);

      // Check if next non-space char is ( — it's a function call
      let nextCharIdx = i;
      while (nextCharIdx < len && line[nextCharIdx] === ' ') nextCharIdx++;

      if (KEYWORDS.has(word)) {
        tokens.push({ text: word, type: 'keyword' });
      } else if (nextCharIdx < len && line[nextCharIdx] === '(') {
        tokens.push({ text: word, type: 'function' });
      } else if (start > 0 && line[start - 1] === '.') {
        tokens.push({ text: word, type: 'function' });
      } else {
        tokens.push({ text: word, type: 'property' });
      }
      continue;
    }

    // Operators
    if ('=<>+-*/!&|'.includes(line[i])) {
      let start = i;
      while (i < len && '=<>+-*/!&|'.includes(line[i])) i++;
      tokens.push({ text: line.slice(start, i), type: 'operator' });
      continue;
    }

    // Punctuation
    if ('(){}[];:,.?'.includes(line[i])) {
      tokens.push({ text: line[i], type: 'punctuation' });
      i++;
      continue;
    }

    // Emoji / special characters
    tokens.push({ text: line[i], type: 'plain' });
    i++;
  }

  return tokens;
}

const TOKEN_COLORS: Record<TokenType, string> = {
  keyword: '#c084fc',    // violet
  string: '#34d399',     // emerald
  function: '#22d3ee',   // cyan
  comment: '#6b7280',    // gray
  operator: '#f472b6',   // pink
  property: '#e2e8f0',   // light slate
  punctuation: '#94a3b8', // slate
  plain: '#e2e8f0',      // light slate
};

function CodeAnimationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const stateRef = useRef({
    currentLine: 0,
    currentChar: 0,
    charTimer: 0,
    linePauseTimer: 0,
    cursorVisible: true,
    cursorTimer: 0,
    isPaused: false,
    pauseTimer: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const state = stateRef.current;

    const CHARS_PER_SECOND = 18; // typing speed
    const LINE_PAUSE_FRAMES = 40; // pause after finishing a line
    const LOOP_PAUSE_FRAMES = 180; // pause before looping
    const CURSOR_BLINK_RATE = 30; // frames per blink toggle

    const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const animate = () => {
      const width = canvas.getBoundingClientRect().width;
      const height = canvas.getBoundingClientRect().height;

      if (width === 0 || height === 0) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      // Clear
      ctx.clearRect(0, 0, width, height);

      // Terminal dimensions
      const padding = 12;
      const terminalX = padding;
      const terminalY = padding;
      const terminalW = width - padding * 2;
      const terminalH = height - padding * 2;
      const titleBarH = 36;
      const borderRadius = 12;

      // Draw terminal shadow
      ctx.save();
      ctx.shadowColor = 'rgba(139, 92, 246, 0.15)';
      ctx.shadowBlur = 30;
      ctx.shadowOffsetY = 10;
      drawRoundedRect(terminalX, terminalY, terminalW, terminalH, borderRadius);
      ctx.fillStyle = '#1e1e2e';
      ctx.fill();
      ctx.restore();

      // Draw terminal body
      drawRoundedRect(terminalX, terminalY, terminalW, terminalH, borderRadius);
      ctx.fillStyle = '#1e1e2e';
      ctx.fill();

      // Draw gradient border
      ctx.save();
      const gradient = ctx.createLinearGradient(terminalX, terminalY, terminalX + terminalW, terminalY + terminalH);
      gradient.addColorStop(0, 'rgba(139, 92, 246, 0.4)');
      gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.3)');
      gradient.addColorStop(1, 'rgba(236, 72, 153, 0.3)');
      drawRoundedRect(terminalX, terminalY, terminalW, terminalH, borderRadius);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      // Draw title bar
      ctx.save();
      drawRoundedRect(terminalX, terminalY, terminalW, titleBarH, borderRadius);
      ctx.clip();
      ctx.fillStyle = '#181825';
      ctx.fillRect(terminalX, terminalY, terminalW, titleBarH);
      ctx.restore();

      // Title bar bottom border
      ctx.beginPath();
      ctx.moveTo(terminalX, terminalY + titleBarH);
      ctx.lineTo(terminalX + terminalW, terminalY + titleBarH);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Traffic light dots
      const dotY = terminalY + titleBarH / 2;
      const dotStartX = terminalX + 20;
      const dotRadius = 5;
      const dotSpacing = 20;

      // Red
      ctx.beginPath();
      ctx.arc(dotStartX, dotY, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#ff5f57';
      ctx.fill();

      // Yellow
      ctx.beginPath();
      ctx.arc(dotStartX + dotSpacing, dotY, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#febc2e';
      ctx.fill();

      // Green
      ctx.beginPath();
      ctx.arc(dotStartX + dotSpacing * 2, dotY, dotRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#28c840';
      ctx.fill();

      // Title text
      ctx.font = '13px "Geist Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.textAlign = 'center';
      ctx.fillText('portfolio.tsx', terminalX + terminalW / 2, dotY + 4.5);
      ctx.textAlign = 'left';

      // Code area
      const codeAreaX = terminalX + 20;
      const codeAreaY = terminalY + titleBarH + 16;
      const codeAreaW = terminalW - 40;
      const lineHeight = 22;
      const maxVisibleLines = Math.floor((terminalH - titleBarH - 32) / lineHeight);

      // Line numbers area
      const lineNumberWidth = 30;

      // Update typing state
      state.cursorTimer++;
      if (state.cursorTimer >= CURSOR_BLINK_RATE) {
        state.cursorVisible = !state.cursorVisible;
        state.cursorTimer = 0;
      }

      if (state.isPaused) {
        state.pauseTimer++;
        if (state.pauseTimer >= LOOP_PAUSE_FRAMES) {
          state.currentLine = 0;
          state.currentChar = 0;
          state.isPaused = false;
          state.pauseTimer = 0;
          state.charTimer = 0;
        }
      } else {
        state.charTimer++;
        if (state.charTimer >= (60 / CHARS_PER_SECOND)) {
          state.charTimer = 0;

          if (state.currentLine < codeSnippets.length) {
            const currentLineText = codeSnippets[state.currentLine];

            if (currentLineText === '') {
              // Empty line, skip immediately
              state.currentLine++;
              state.currentChar = 0;
            } else if (state.currentChar < currentLineText.length) {
              state.currentChar++;
              state.cursorVisible = true;
              state.cursorTimer = 0;
            } else {
              // Finished line
              state.linePauseTimer++;
              if (state.linePauseTimer >= LINE_PAUSE_FRAMES) {
                state.currentLine++;
                state.currentChar = 0;
                state.linePauseTimer = 0;
              }
            }
          } else {
            // All lines typed, start loop pause
            state.isPaused = true;
            state.pauseTimer = 0;
          }
        }
      }

      // Calculate which lines to show (scroll if needed)
      const totalLines = state.currentLine + 1;
      const scrollOffset = Math.max(0, totalLines - maxVisibleLines);

      // Draw visible code lines
      ctx.font = '14px "Geist Mono", monospace';

      for (let lineIdx = scrollOffset; lineIdx <= Math.min(state.currentLine, codeSnippets.length - 1); lineIdx++) {
        const visibleIdx = lineIdx - scrollOffset;
        const y = codeAreaY + visibleIdx * lineHeight;

        if (y > terminalY + terminalH - 20) break;

        // Line number
        const lineNum = (lineIdx + 1).toString();
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillText(lineNum, codeAreaX + lineNumberWidth - ctx.measureText(lineNum).width, y);

        // Code text
        const lineText = codeSnippets[lineIdx];
        const charCount = lineIdx === state.currentLine ? state.currentChar : lineText.length;
        const visibleText = lineText.slice(0, charCount);

        // Tokenize and draw with syntax highlighting
        const tokens = tokenizeLine(visibleText);
        let xPos = codeAreaX + lineNumberWidth + 12;

        for (const token of tokens) {
          ctx.fillStyle = TOKEN_COLORS[token.type];
          ctx.fillText(token.text, xPos, y);
          xPos += ctx.measureText(token.text).width;
        }

        // Draw cursor at the end of current line
        if (lineIdx === state.currentLine && state.cursorVisible && !state.isPaused) {
          const fullTokens = tokenizeLine(visibleText);
          let cursorX = codeAreaX + lineNumberWidth + 12;
          for (const token of fullTokens) {
            cursorX += ctx.measureText(token.text).width;
          }
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(cursorX, y - 13, 2, 16);
        }
      }

      // Draw cursor blinking when paused (at the end)
      if (state.isPaused && state.cursorVisible) {
        const lastLineIdx = codeSnippets.length - 1;
        const visibleIdx = lastLineIdx - scrollOffset;
        if (visibleIdx >= 0) {
          const y = codeAreaY + visibleIdx * lineHeight;
          const lastLine = codeSnippets[lastLineIdx];
          const tokens = tokenizeLine(lastLine);
          let cursorX = codeAreaX + lineNumberWidth + 12;
          for (const token of tokens) {
            cursorX += ctx.measureText(token.text).width;
          }
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(cursorX, y - 13, 2, 16);
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      aria-hidden="true"
    />
  );
}

// ─── Typing Effect Hook ────────────────────────────────────────────

function useTypingEffect(texts: string[], typingSpeed = 80, deletingSpeed = 40, pauseDuration = 2000) {
  const [displayText, setDisplayText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentText = texts[textIndex];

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

  // Mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const parallaxX = useSpring(mouseX, { stiffness: 30, damping: 15 });
  const parallaxY = useSpring(mouseY, { stiffness: 30, damping: 15 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      // Scale down the movement for subtle parallax
      mouseX.set(((e.clientX - rect.left - centerX) / centerX) * 10);
      mouseY.set(((e.clientY - rect.top - centerY) / centerY) * 10);
    },
    [mouseX, mouseY]
  );

  return (
    <section
      id="hero"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-bg"
    >
      {/* Particle Canvas Background */}
      <ParticleCanvas />

      {/* Gradient orbs for atmosphere */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-violet-500/20 rounded-full blur-[120px]" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-pink-500/10 rounded-full blur-[100px]" />
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 w-full">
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
                <span className="dark:text-white text-foreground dark:glow-text">{personalInfo.name}</span>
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

          {/* Right Side - Code Animation Canvas */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="flex-1 lg:max-w-[40%] w-full"
          >
            <div className="relative w-full aspect-[4/3] max-h-[500px] glass-card rounded-2xl overflow-hidden p-0">
              {/* The canvas fills the entire glass card */}
              <CodeAnimationCanvas />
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
