'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import {
  MapPin,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Download,
  Coffee,
  Bug,
  BookOpen,
  Globe,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Sparkles,
  Code2,
  Heart,
  Rocket,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { FormattedName, NameInitialsBadge } from '@/components/FormattedName';
import { getSocialIcon } from '@/lib/social-icons';

// Helper: Get first character of name as-is
function getFirstCharOfName(name?: string): string {
  if (!name) return '?';
  const trimmed = name.trim();
  return trimmed.charAt(0).toUpperCase() || '?';
}

// Default fun facts (used when no API data available)
const defaultFunFacts = [
  { icon: Coffee, label: '1000+', description: 'Cups of coffee while coding', color: 'from-amber-500 to-orange-500' },
  { icon: Bug, label: '500+', description: 'Bugs fixed (and created some too)', color: 'from-rose-500 to-pink-500' },
  { icon: BookOpen, label: '50+', description: 'Tech books read', color: 'from-emerald-500 to-green-500' },
  { icon: Globe, label: '10+', description: 'Countries with clients', color: 'from-cyan-500 to-blue-500' },
];

// Map emoji strings to Lucide icon components
const emojiToIcon: Record<string, React.ComponentType<{ className?: string }>> = {
  '☕': Coffee,
  '🐛': Bug,
  '📚': BookOpen,
  '🌍': Globe,
  '✨': Sparkles,
  '💻': Code2,
  '❤️': Heart,
  '🚀': Rocket,
};

function getIcon(emojiStr: string): React.ComponentType<{ className?: string }> {
  return emojiToIcon[emojiStr] || Sparkles;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
};

const timelineItemVariants = {
  hidden: { opacity: 0, x: 40 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.6, ease: 'easeOut' as const },
  },
};

// Fixed set of 6 programming/tool icons with their brand colors
const profileIcons = [
  { name: 'React', color: '#61DAFB' },
  { name: 'TypeScript', color: '#3178C6' },
  { name: 'Node.js', color: '#689F63' },
  { name: 'Python', color: '#3776AB' },
  { name: 'Tailwind', color: '#06B6D4' },
  { name: 'Git', color: '#F05032' },
];

// SVG icons for the profile orbiting icons
function ProfileOrbitIcon({ name, color, size = 24 }: { name: string; color: string; size?: number }) {
  // Simple icon representations
  const iconMap: Record<string, React.ReactNode> = {
    'React': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="2.5" fill={color} />
        <ellipse cx="12" cy="12" rx="10" ry="4" stroke={color} strokeWidth="1.2" fill="none" />
        <ellipse cx="12" cy="12" rx="10" ry="4" stroke={color} strokeWidth="1.2" fill="none" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" stroke={color} strokeWidth="1.2" fill="none" transform="rotate(120 12 12)" />
      </svg>
    ),
    'TypeScript': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill={color} />
        <path d="M15 17.5v-2c0-.83-.67-1.5-1.5-1.5H11v-2h2.5c.83 0 1.5-.67 1.5-1.5V8c0-2.21-1.79-4-4-4H7v2h3.5c1.1 0 2 .9 2 2v1c0 .83-.67 1.5-1.5 1.5H8.5v2H11c.83 0 1.5.67 1.5 1.5V18c0 1.1-.9 2-2 2H7v2h3.5c2.21 0 4-1.79 4-4v-.5z" fill="white" />
        <path d="M15 18h5v2h-5z" fill="white" />
      </svg>
    ),
    'Node.js': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M12 2.25c-.34 0-.68.09-.98.26L4.5 6.5c-.6.35-.98.99-.98 1.68v8.64c0 .7.37 1.33.98 1.68l1.72.99c.84.41 1.14.41 1.52.41 1.24 0 1.95-.75 1.95-2.06V9.05c0-.15-.12-.27-.27-.27h-1.2c-.15 0-.27.12-.27.27v8.79c0 .58-.6 1.16-1.58.67l-1.79-1.03a.34.34 0 01-.17-.3V8.18c0-.12.07-.24.17-.3l6.52-3.76c.1-.06.24-.06.34 0l6.52 3.76c.1.06.17.17.17.3v8.64c0 .12-.07.24-.17.3l-6.52 3.76c-.1.06-.24.06-.35 0l-1.67-.99c-.08-.05-.19-.05-.28-.02-.77.34-.92.39-1.63.59-.18.05-.45.14.1.4l2.18 1.29c.3.17.64.26.99.26s.69-.09.99-.26l6.52-3.76c.6-.35.98-.99.98-1.68V8.18c0-.7-.37-1.33-.98-1.68l-6.52-3.76c-.3-.17-.64-.25-.99-.25z" fill={color} />
      </svg>
    ),
    'Python': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M11.91 2C6.74 2 7.16 4.16 7.16 4.16l.01 2.24h4.84v.67H5.67S2 6.52 2 11.77s3.21 5.06 3.21 5.06h1.92v-2.44s-.1-3.21 3.16-3.21h5.44s3.06.05 3.06-2.96V4.72S19.29 2 11.91 2zm-3.1 1.57a.98.98 0 110 1.96.98.98 0 010-1.96z" fill={color} />
        <path d="M12.09 22c5.17 0 4.75-2.16 4.75-2.16l-.01-2.24h-4.84v-.67h6.34S22 17.48 22 12.23s-3.21-5.06-3.21-5.06h-1.92v2.44s.1 3.21-3.16 3.21H8.27s-3.06-.05-3.06 2.96v3.5S4.71 22 12.09 22zm3.1-1.57a.98.98 0 110-1.96.98.98 0 010 1.96z" fill="#FFD43B" />
      </svg>
    ),
    'Tailwind': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M12.001 4.8c-2.667 0-4.334 1.333-5.001 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.304.74 1.907 1.352C13.39 9.645 14.57 10.8 17 10.8c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.304-.74-1.907-1.352C15.611 5.955 14.431 4.8 12.001 4.8zM7.001 11.2c-2.667 0-4.334 1.333-5.001 4 1-1.333 2.167-1.833 3.5-1.5.76.19 1.304.74 1.907 1.352C8.39 16.045 9.57 17.2 12 17.2c2.667 0 4.333-1.333 5-4-1 1.333-2.167 1.833-3.5 1.5-.76-.19-1.304-.74-1.907-1.352C10.611 12.355 9.431 11.2 7.001 11.2z" fill={color} />
      </svg>
    ),
    'Git': (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M23.546 10.93L13.067.452c-.604-.603-1.582-.603-2.188 0L8.708 2.627l2.76 2.76a1.838 1.838 0 012.327 2.341l2.66 2.66a1.838 1.838 0 11-1.103 1.033l-2.48-2.48v6.53a1.838 1.838 0 11-1.512-.067V8.76a1.838 1.838 0 01-.998-2.41L7.628 3.623.452 10.8c-.603.605-.603 1.584 0 2.19l10.48 10.477c.604.604 1.582.604 2.186 0l10.43-10.43c.605-.603.605-1.582 0-2.188" fill={color} />
      </svg>
    ),
  };

  return (
    <span title={name} className="flex items-center justify-center">
      {iconMap[name] || <Code2 size={size} style={{ color }} />}
    </span>
  );
}

const timelineDetails: Record<string, { achievements: string[]; skills: string[] }> = {
  "2024": {
    achievements: [
      "Led architectural design and deployment of Production RAG pipelines, decreasing LLM hallucination rates by 35%.",
      "Migrated legacy client-side React codebases to Next.js App Router, boosting page speed by 40%.",
      "Mentored 5+ junior developers on modern TypeScript standards, clean code principles, and testing practices."
    ],
    skills: ["Next.js", "OpenAI API", "LangChain", "TypeScript", "AWS"]
  },
  "2023": {
    achievements: [
      "Designed and optimized relational database schemas handling complex transactional data under Prisma ORM.",
      "Engineered real-time features using WebSockets and Node.js backend systems, scaling to support concurrent active sessions.",
      "Created highly responsive user interfaces utilizing Tailwind CSS and Framer Motion."
    ],
    skills: ["React", "Node.js", "PostgreSQL", "WebSocket", "Prisma"]
  },
  "2022": {
    achievements: [
      "Developed high-fidelity web pages from Figma designs, ensuring responsive coverage and pixel perfection.",
      "Managed front-end application state and global data flows using Redux Toolkit.",
      "Refactored components to conform to WCAG 2.1 accessibility guidelines, raising access audits by 25%."
    ],
    skills: ["React", "JavaScript", "HTML5/CSS3", "Tailwind CSS", "Figma"]
  },
  "2021": {
    achievements: [
      "Mastered programming fundamentals, data structures, algorithms, and object-oriented paradigms.",
      "Built over 15 mini-projects ranging from custom REST API clients to portfolio landing pages.",
      "Gained proficiency in source control workflow commands, command-line utilities, and package managers."
    ],
    skills: ["HTML5", "CSS3", "JavaScript", "Git", "Python"]
  }
};

export default function AboutSection() {
  const [isClient, setIsClient] = useState(false);
  const [expandedYear, setExpandedYear] = useState<string | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || { name: '', title: '', bio: '', email: '', phone: '', location: '', status: '', availability: '', social: { github: '', linkedin: '', twitter: '' }, tagline: '' };
  const timelineData = portfolioData?.timeline || [];
  const socialLinks = portfolioData?.socialLinks || [];
  const profilePhoto = portfolioData?.profilePhoto || '';
  const resumeUrl = portfolioData?.resumeUrl || '';

  // Build fun facts from API data or defaults
  const funFacts = portfolioData?.aboutFunFacts?.length
    ? portfolioData.aboutFunFacts.map(fact => ({
        ...fact,
        icon: getIcon(fact.icon),
      }))
    : defaultFunFacts;

  const sectionRef = useRef<HTMLDivElement>(null);

  // Orbit configurations for true 3D planetary animations
  const baseOrbitConfigs = [
    { size: 280, tiltX: 70, tiltY: 15, duration: 20, direction: 'cw' },
    { size: 350, tiltX: 65, tiltY: -25, duration: 25, direction: 'ccw' },
    { size: 420, tiltX: 75, tiltY: 35, duration: 30, direction: 'cw' },
    { size: 310, tiltX: 60, tiltY: -10, duration: 22, direction: 'ccw' },
    { size: 380, tiltX: 80, tiltY: 20, duration: 28, direction: 'cw' },
    { size: 450, tiltX: 70, tiltY: -40, duration: 35, direction: 'ccw' },
  ];


  // Build social links from API data or fallback to personalInfo.social
  const displaySocials = socialLinks.length > 0
    ? socialLinks.map(link => ({ icon: getSocialIcon(link.platform), href: link.url, label: link.platform }))
    : [
        { icon: Github, href: personalInfo.social.github, label: 'GitHub' },
        { icon: Linkedin, href: personalInfo.social.linkedin, label: 'LinkedIn' },
        { icon: Twitter, href: personalInfo.social.twitter, label: 'Twitter' },
      ];

  return (
    <section id="about" className="section-padding relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="gradient-text">Me</span>
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 via-cyan-500 to-pink-500 mx-auto rounded-full" />
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-lg">
            Get to know the person behind the code
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          {/* Left: Profile Card with Orbiting Icons */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="glass-card-static rounded-2xl p-4 sm:p-6 md:p-8 relative overflow-visible">
              {/* Subtle gradient background overlay */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-purple-500/[0.03] via-transparent to-cyan-500/[0.03] pointer-events-none" />

              {/* Profile Photo with Orbiting Icons - 3D scene container */}
              <div 
                className="relative mx-auto mb-6 w-[220px] h-[220px] sm:w-[320px] sm:h-[320px] md:w-[380px] md:h-[380px] lg:w-[460px] lg:h-[460px]"
                style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
              >
                {/* Pulsing glow effect around profile photo */}
                <div className="absolute top-1/2 left-1/2" style={{ transform: 'translate3d(-50%, -50%, -10px)' }}>
                  <div className="w-36 h-36 sm:w-48 sm:h-48 md:w-56 md:h-56 lg:w-72 lg:h-72 rounded-full bg-gradient-to-br from-purple-500/20 via-cyan-500/20 to-pink-500/20 animate-pulse" />
                </div>
                <div className="absolute top-1/2 left-1/2" style={{ transform: 'translate3d(-50%, -50%, -15px)' }}>
                  <div className="w-44 h-44 sm:w-56 sm:h-56 md:w-64 md:h-64 lg:w-80 lg:h-80 rounded-full bg-gradient-to-br from-purple-500/10 via-cyan-500/10 to-pink-500/10 animate-pulse" style={{ animationDelay: '0.5s' }} />
                </div>

                {/* Central Profile Image */}
                <div 
                  className="absolute top-1/2 left-1/2 z-10"
                  style={{ transform: 'translate3d(-50%, -50%, 0)', transformStyle: 'preserve-3d' }}
                >
                  {profilePhoto ? (
                    <div className="relative w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-56 lg:h-56 rounded-full p-1 bg-gradient-to-br from-purple-500 to-cyan-500 shadow-xl shadow-purple-500/20">
                      <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-background bg-background">
                        <Image 
                          src={profilePhoto} 
                          alt={personalInfo.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 112px, (max-width: 768px) 160px, (max-width: 1024px) 192px, 224px"
                          priority
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="w-28 h-28 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-56 lg:h-56 rounded-full p-1 bg-gradient-to-br from-purple-500 to-cyan-500 shadow-xl shadow-purple-500/20">
                      <div className="w-full h-full rounded-full border-4 border-background bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center backdrop-blur-md">
                        <span className="text-4xl sm:text-6xl text-foreground font-bold">
                          {personalInfo.name ? personalInfo.name.charAt(0).toUpperCase() : 'G'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* True 3D Orbital Paths & Planets */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {profileIcons.map((icon, i) => {
                    const config = baseOrbitConfigs[i % baseOrbitConfigs.length];
                    // Responsive scaling factor for orbits
                    const factor = isClient && window.innerWidth < 640 ? 0.6 : isClient && window.innerWidth < 768 ? 0.8 : 1.0;
                    const size = config.size * factor;
                    const isVisibleRing = i < 3; // Only draw the first 3 rings to avoid clutter

                    return (
                      <div
                        key={icon.name}
                        className="absolute inset-0"
                        style={{
                          transformStyle: 'preserve-3d',
                          transform: `rotateX(${config.tiltX}deg) rotateY(${config.tiltY}deg)`,
                        }}
                      >
                        {/* Visible orbit path ring */}
                        {isVisibleRing && (
                          <div
                            className="absolute top-1/2 left-1/2 rounded-full border border-foreground/[0.06] dark:border-foreground/[0.04]"
                            style={{
                              width: `${size}px`,
                              height: `${size}px`,
                              transform: `translate(-50%, -50%)`,
                            }}
                          />
                        )}

                        {/* Planet revolving container */}
                        <div
                          className={`absolute top-1/2 left-1/2 orbit-spin-${config.direction}`}
                          style={{
                            width: `${size}px`,
                            height: `${size}px`,
                            // @ts-expect-error CSS custom properties
                            '--orbit-duration': `${config.duration}s`,
                            animationDelay: `${-(i / profileIcons.length) * config.duration}s`,
                            transformStyle: 'preserve-3d',
                          }}
                        >
                          {/* Planet placed at the top edge of the ring */}
                          <div
                            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"
                            style={{ transformStyle: 'preserve-3d' }}
                          >
                            {/* Counter-rotation to keep upright */}
                            <div
                              className={`orbit-spin-reverse-${config.direction}`}
                              style={{
                                // @ts-expect-error CSS custom properties
                                '--orbit-duration': `${config.duration}s`,
                                animationDelay: `${-(i / profileIcons.length) * config.duration}s`,
                                transformStyle: 'preserve-3d',
                              }}
                            >
                              {/* Reverse the orbital tilt to face camera completely */}
                              <div
                                style={{ transform: `rotateY(${-config.tiltY}deg) rotateX(${-config.tiltX}deg)` }}
                              >
                                <div
                                  className="w-8 h-8 sm:w-10 sm:h-10 lg:w-11 lg:h-11 rounded-xl bg-[var(--glass-card-bg)] border border-[var(--glass-card-border)] shadow-[var(--glass-card-shadow)] flex items-center justify-center backdrop-blur-md"
                                >
                                  <ProfileOrbitIcon name={icon.name} color={icon.color} size={isClient && window.innerWidth < 640 ? 16 : 22} />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Name & Title */}
              <div className="text-center mb-4">
                <FormattedName name={personalInfo.name} size="lg" variant="gradient" className="!text-2xl" as="h2" />
                <p className="gradient-text font-semibold text-base sm:text-lg">{personalInfo.title}</p>
              </div>

              {/* Location & Email */}
              <div className="flex flex-col items-center gap-2 mb-4 text-muted-foreground text-xs sm:text-sm">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  <span>{personalInfo.location}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4" />
                  <span>{personalInfo.email}</span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex justify-center mb-6">
                <Badge
                  variant="outline"
                  className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-500 border-emerald-500/30 px-4 py-1.5 text-sm"
                >
                  <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2 inline-block animate-pulse" />
                  {personalInfo.status}
                </Badge>
              </div>

              {/* Social Links */}
              <div className="flex justify-center gap-3 mb-6">
                {displaySocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl glass flex items-center justify-center text-muted-foreground hover:text-violet-600 dark:hover:text-violet-400 transition-colors duration-300"
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>

              {/* Bio */}
              <p className="text-muted-foreground text-center text-sm sm:text-base leading-relaxed mb-6 px-2">
                {personalInfo.bio}
              </p>

              {/* Download Resume Button */}
              <div className="flex justify-center">
                {resumeUrl ? (
                  <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white shadow-lg hover:shadow-xl hover:shadow-purple-500/25 transition-all duration-300 group"
                  >
                    <a
                      href={resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                      Download Resume
                    </a>
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white shadow-lg hover:shadow-xl hover:shadow-purple-500/25 transition-all duration-300 group"
                  >
                    <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                    Download Resume
                  </Button>
                )}
              </div>
            </div>
          </motion.div>

          {/* Right: Career Timeline */}
          <div>
            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-2xl font-bold mb-8 flex items-center gap-2"
            >
              <ChevronRight className="w-6 h-6 text-purple-500" />
              Career Journey
            </motion.h3>

            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-[22px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-purple-500 via-cyan-500 to-pink-500 opacity-30" />

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-8"
              >
                {timelineData.map((item: any) => {
                  let achievements: string[] = [];
                  let skills: string[] = [];

                  if (item.achievements) {
                    try {
                      if (item.achievements.trim().startsWith('[')) {
                        achievements = JSON.parse(item.achievements);
                      } else {
                        achievements = item.achievements.split('\n').map((a: string) => a.trim()).filter(Boolean);
                      }
                    } catch {}
                  }
                  if (item.skills) {
                    try {
                      if (item.skills.trim().startsWith('[')) {
                        skills = JSON.parse(item.skills);
                      } else {
                        skills = item.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
                      }
                    } catch {}
                  }

                  // Fallback to static legacy details if empty
                  const legacy = timelineDetails[item.year];
                  if (achievements.length === 0 && legacy?.achievements) {
                    achievements = legacy.achievements;
                  }
                  if (skills.length === 0 && legacy?.skills) {
                    skills = legacy.skills;
                  }

                  const hasDetails = achievements.length > 0 || skills.length > 0;
                  const isExpanded = expandedYear === item.year;
                  return (
                    <motion.div
                      key={item.year}
                      variants={timelineItemVariants}
                      className="relative flex gap-6 group"
                    >
                      {/* Timeline dot */}
                      <div className="relative z-10 flex-shrink-0">
                        <button
                          onClick={() => setExpandedYear(isExpanded ? null : item.year)}
                          className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 outline-none ${
                            isExpanded
                              ? 'bg-gradient-to-br from-violet-500 to-cyan-500 scale-110 shadow-[0_0_15px_rgba(var(--theme-primary-rgb),0.6)] border-2 border-transparent'
                              : 'bg-gradient-to-br from-violet-500/20 to-cyan-500/20 border-2 border-violet-500/40 group-hover:border-violet-500 hover:scale-105'
                          }`}
                          aria-label={`Toggle achievements for ${item.year}`}
                        >
                          <div className={`w-3 h-3 rounded-full transition-all duration-500 ${
                            isExpanded ? 'bg-white scale-110' : 'bg-violet-500 group-hover:shadow-[0_0_12px_rgba(var(--theme-primary-rgb),0.6)]'
                          }`} />
                        </button>
                      </div>

                      {/* Content card */}
                      <div
                        onClick={() => setExpandedYear(isExpanded ? null : item.year)}
                        className={`glass-card rounded-xl p-5 flex-1 cursor-pointer transition-all duration-300 border ${
                          isExpanded
                            ? 'border-violet-500 bg-violet-500/[0.04] shadow-md shadow-violet-500/5'
                            : 'hover:border-violet-500/30 hover:bg-violet-500/[0.01]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
                          <div className="flex items-center gap-3">
                            <Badge className="bg-gradient-to-r from-violet-600 to-cyan-600 text-white border-0 text-xs font-bold px-3 py-1">
                              {item.year}
                            </Badge>
                            <h4 className="font-semibold text-foreground group-hover:text-violet-500 dark:group-hover:text-violet-400 transition-colors">{item.title}</h4>
                          </div>
                          <div className="text-muted-foreground hover:text-foreground transition-colors p-1">
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-violet-500" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </div>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed mb-1">
                          {item.description}
                        </p>

                        {/* Collapsible achievements & skills details */}
                        <AnimatePresence initial={false}>
                          {isExpanded && hasDetails && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: 'easeInOut' }}
                              className="overflow-hidden mt-4 pt-4 border-t border-border/50"
                            >
                              {achievements.length > 0 && (
                                <>
                                  <h5 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2.5">Key Contributions:</h5>
                                  <ul className="space-y-2 mb-4">
                                    {achievements.map((ach, idx) => (
                                      <li key={idx} className="flex gap-2.5 items-start text-xs text-muted-foreground leading-relaxed">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                        <span>{ach}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </>
                              )}

                              {skills.length > 0 && (
                                <>
                                  <h5 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Technologies Used:</h5>
                                  <div className="flex flex-wrap gap-1.5">
                                    {skills.map((skill) => (
                                      <Badge
                                        key={skill}
                                        variant="secondary"
                                        className="bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20 text-[10px] px-2 py-0.5"
                                      >
                                        {skill}
                                      </Badge>
                                    ))}
                                  </div>
                                </>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Fun Facts */}
        <div>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16"
          >
            {funFacts.map((fact) => {
              const Icon = fact.icon;
              return (
                <motion.div
                  key={fact.label}
                  variants={itemVariants}
                  className="glass-card rounded-xl p-6 text-center group cursor-default"
                >
                  <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${fact.color} bg-opacity-10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <div className={`bg-gradient-to-br ${fact.color} bg-clip-text`}>
                      <Icon className="w-6 h-6 text-white/90" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold gradient-text mb-1">{fact.label}</p>
                  <p className="text-muted-foreground text-xs leading-snug">{fact.description}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
