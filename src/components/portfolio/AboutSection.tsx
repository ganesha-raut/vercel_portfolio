'use client';

import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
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
  Sparkles,
  Code2,
  Heart,
  Rocket,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { TechIcon } from '@/components/portfolio/TechIcons';
import { personalInfo as fallbackPersonalInfo, timeline as fallbackTimeline, techStack as fallbackTechStack } from '@/lib/portfolio-data';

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

// Orbiting Icon Component
function OrbitingIcon({
  tech,
  orbitRadius,
  orbitDuration,
  startAngle,
  isHovered,
}: {
  tech: { name: string; icon: string };
  orbitRadius: number;
  orbitDuration: number;
  startAngle: number;
  isHovered: boolean;
}) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div
      className="orbit-icon absolute top-1/2 left-1/2"
      style={{
        // @ts-expect-error CSS custom properties
        '--orbit-radius': `${orbitRadius}px`,
        '--orbit-duration': isHovered ? `${orbitDuration * 2}s` : `${orbitDuration}s`,
        animationDelay: `${-startAngle / 360 * orbitDuration}s`,
        marginTop: '-20px',
        marginLeft: '-20px',
      }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[var(--glass-card-bg)] backdrop-blur-xl border border-[var(--glass-card-border)] shadow-[var(--glass-card-shadow)] flex items-center justify-center text-lg sm:text-xl transition-all duration-300 hover:scale-110 hover:shadow-lg hover:shadow-violet-500/20 cursor-default relative">
        <TechIcon name={tech.name} size={22} fallback={tech.icon} />
        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-foreground text-background text-xs font-medium whitespace-nowrap z-50 pointer-events-none">
            {tech.name}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AboutSection() {
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || fallbackPersonalInfo;
  const timelineData = portfolioData?.timeline || fallbackTimeline;
  const techStackData = portfolioData?.techStack || fallbackTechStack;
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

  // Orbiting tech icons data - first 8 items from techStack
  const orbitingIcons = techStackData.slice(0, 8).map((tech, i) => ({
    ...tech,
    orbitRadius: 110 + (i % 3) * 18,
    orbitDuration: 12 + i * 1.5,
    startAngle: (i / 8) * 360,
  }));

  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  const timelineRef = useRef<HTMLDivElement>(null);
  const timelineInView = useInView(timelineRef, { once: true, margin: '-80px' });

  const factsRef = useRef<HTMLDivElement>(null);
  const factsInView = useInView(factsRef, { once: true, margin: '-50px' });

  const [isProfileHovered, setIsProfileHovered] = useState(false);

  // Social icon mapping
  const socialIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    github: Github, linkedin: Linkedin, twitter: Twitter,
  };
  const getSocialIcon = (platform: string) => socialIconMap[platform.toLowerCase()] || Globe;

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
          ref={sectionRef}
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="gradient-text">Me</span>
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 via-cyan-500 to-pink-500 mx-auto rounded-full" />
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto text-lg">
            Get to know the person behind the code
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Left: Profile Card with Orbiting Icons */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div className="glass-card rounded-2xl p-8 relative overflow-visible">
              {/* Shimmer overlay */}
              <div className="absolute inset-0 animate-shimmer pointer-events-none rounded-2xl" />

              {/* Orbiting Icons Container with Profile Photo */}
              <div
                className="relative mx-auto mb-6"
                style={{ width: '280px', height: '280px' }}
                onMouseEnter={() => setIsProfileHovered(true)}
                onMouseLeave={() => setIsProfileHovered(false)}
              >
                {/* Central Profile Photo */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
                  <div className="relative">
                    <div className="w-28 h-28 rounded-full bg-gradient-to-br from-purple-500 via-cyan-500 to-pink-500 p-[3px]">
                      {profilePhoto ? (
                        <div className="w-full h-full rounded-full overflow-hidden">
                          <img
                            src={profilePhoto}
                            alt={personalInfo.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              target.parentElement!.innerHTML = `<span class=\"w-full h-full rounded-full bg-background flex items-center justify-center text-4xl font-bold gradient-text\">${personalInfo.name.charAt(0)}</span>`;
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-full rounded-full bg-background flex items-center justify-center text-4xl font-bold gradient-text">
                          {personalInfo.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    {/* Status dot */}
                    <div className="absolute bottom-1 right-1">
                      <div className="w-5 h-5 bg-emerald-500 rounded-full border-2 border-background" />
                      <div className="absolute inset-0 w-5 h-5 bg-emerald-500 rounded-full animate-pulse-ring" />
                    </div>
                  </div>
                </div>

                {/* Orbiting Icons */}
                {orbitingIcons.map((item, i) => (
                  <OrbitingIcon
                    key={item.name}
                    tech={item}
                    orbitRadius={item.orbitRadius}
                    orbitDuration={item.orbitDuration}
                    startAngle={item.startAngle}
                    isHovered={isProfileHovered}
                  />
                ))}

                {/* Subtle orbit path ring */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full border border-foreground/5" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[256px] h-[256px] rounded-full border border-foreground/5" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[292px] h-[292px] rounded-full border border-foreground/3" />
                </div>
              </div>

              {/* Name & Title */}
              <div className="text-center mb-4">
                <h3 className="text-2xl font-bold mb-1">{personalInfo.name}</h3>
                <p className="gradient-text font-semibold text-lg">{personalInfo.title}</p>
              </div>

              {/* Location & Email */}
              <div className="flex flex-col items-center gap-2 mb-4 text-muted-foreground text-sm">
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
                  className="bg-emerald-500/10 text-emerald-500 border-emerald-500/30 px-4 py-1.5 text-sm"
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
                    className="w-10 h-10 rounded-xl glass flex items-center justify-center text-muted-foreground hover:text-purple-500 transition-colors duration-300"
                    aria-label={social.label}
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>

              {/* Bio */}
              <p className="text-muted-foreground text-center leading-relaxed mb-6">
                {personalInfo.bio}
              </p>

              {/* Download Resume Button */}
              <div className="flex justify-center">
                {resumeUrl ? (
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      size="lg"
                      className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white shadow-lg hover:shadow-xl hover:shadow-purple-500/25 transition-all duration-300 group"
                    >
                      <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                      Download Resume
                    </Button>
                  </a>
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
          <div ref={timelineRef}>
            <motion.h3
              initial={{ opacity: 0, y: 20 }}
              animate={timelineInView ? { opacity: 1, y: 0 } : {}}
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
                animate={timelineInView ? 'visible' : 'hidden'}
                className="space-y-8"
              >
                {timelineData.map((item) => (
                  <motion.div
                    key={item.year}
                    variants={timelineItemVariants}
                    className="relative flex gap-6 group"
                  >
                    {/* Timeline dot */}
                    <div className="relative z-10 flex-shrink-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 border-2 border-purple-500/40 flex items-center justify-center group-hover:border-purple-500 transition-colors duration-300">
                        <div className="w-3 h-3 rounded-full bg-purple-500 group-hover:shadow-[0_0_12px_rgba(139,92,246,0.6)] transition-shadow duration-300" />
                      </div>
                    </div>

                    {/* Content card */}
                    <div className="glass-card rounded-xl p-5 flex-1 group-hover:border-purple-500/30">
                      <div className="flex items-center gap-3 mb-2 flex-wrap">
                        <Badge className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0 text-xs font-bold px-3 py-1">
                          {item.year}
                        </Badge>
                        <h4 className="font-semibold text-foreground">{item.title}</h4>
                      </div>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Fun Facts */}
        <div ref={factsRef}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={factsInView ? 'visible' : 'hidden'}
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
