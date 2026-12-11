'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Sun, Moon, ArrowLeft, Home, FolderKanban, Briefcase, Mail, LayoutGrid, User, Cpu, Award, BookOpen, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { navItems } from '@/lib/portfolio-data';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { cn } from '@/lib/utils';
import ThemeColorCustomizer from '@/components/portfolio/ThemeColorCustomizer';

import { useRouter } from 'next/navigation';
import BookServiceButton from '@/components/portfolio/BookServiceButton';

interface NavigationProps {
  activeSection: string;
  onSectionChange?: (section: string) => void;
  selectedProjectId?: string | null;
}

export default function Navigation({ activeSection, onSectionChange, selectedProjectId }: NavigationProps) {
  const { theme, setTheme } = useTheme();
  const portfolioData = usePortfolio();
  const personalInfo = portfolioData?.personalInfo || { name: '', title: '', social: { github: '', linkedin: '', twitter: '' } };
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  // Handle mount for hydration using useSyncExternalStore
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const handleNavClick = useCallback(
    (sectionId: string) => {
      setIsOpen(false);
      if (sectionId === 'home') {
        router.push('/');
      } else {
        router.push(`/${sectionId}`);
      }
      if (onSectionChange) {
        onSectionChange(sectionId);
      }
      // Jump to top instantly when switching sections
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [router, onSectionChange]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  const projects = portfolioData?.projects || [];
  const currentProject = selectedProjectId ? projects.find((p) => p.id === selectedProjectId) : null;
  const isProjectDetailMode = activeSection === 'project-detail' && currentProject;

  return (
    <>
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow] duration-500 glass border-b border-border"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-18">
          {isProjectDetailMode ? (
            <>
              {/* Back to Projects Link */}
              <Link
                href="/projects"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-border/80 bg-background/50 hover:border-violet-500/40 hover:bg-violet-500/5 transition-all text-xs font-semibold text-muted-foreground hover:text-foreground group cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                <span>Back to Projects</span>
              </Link>

              {/* Center Project Title */}
              <span className="text-sm font-bold gradient-text tracking-tight max-w-[150px] sm:max-w-xs md:max-w-md truncate">
                {currentProject.title}
              </span>

              {/* Theme Toggle */}
              <div className="flex items-center gap-1">
                {mounted && (
                  <>
                    <ThemeColorCustomizer />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleTheme}
                      className="text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-lg h-9 w-9"
                      aria-label="Toggle theme"
                    >
                      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </Button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Logo */}
              <Link
                href="/"
                onClick={() => {
                  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                }}
                className="flex items-center gap-2.5 group"
              >
                <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden flex items-center justify-center shadow-md group-hover:shadow-violet-500/40 transition-all duration-300 group-hover:scale-105 border border-primary/10 bg-background/50">
                  <Image src="/favicon.png" alt="Logo" fill className="object-contain p-0.5" sizes="44px" priority />
                </div>
                <span className="text-xl font-bold gradient-text tracking-tight">
                  {personalInfo.name}
                </span>
              </Link>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center gap-1">
                {navItems.map((item) => {
                  const sectionId = item.href.replace('#', '');
                  const isActive = mounted && activeSection === sectionId;

                  return (
                    <Link
                      key={item.href}
                      href={sectionId === 'home' ? '/' : `/${sectionId}`}
                      onClick={() => {
                        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                      }}
                      className={cn(
                        'relative px-4 py-2 text-sm font-medium transition-colors duration-300 rounded-lg',
                        isActive
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {item.label}
                      {isActive && (
                        <div className="absolute inset-0 rounded-lg bg-primary/10" />
                      )}
                    </Link>
                  );
                })}

                {/* Theme Toggle */}
                {mounted && (
                  <div className="flex items-center gap-1 ml-2">
                    <ThemeColorCustomizer />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleTheme}
                      className="text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-lg"
                      aria-label="Toggle theme"
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {theme === 'dark' ? (
                          <motion.div
                            key="sun"
                            initial={{ rotate: -90, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            exit={{ rotate: 90, scale: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Sun className="h-5 w-5" />
                          </motion.div>
                        ) : (
                          <motion.div
                            key="moon"
                            initial={{ rotate: 90, scale: 0 }}
                            animate={{ rotate: 0, scale: 1 }}
                            exit={{ rotate: -90, scale: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <Moon className="h-5 w-5" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Button>
                  </div>
                )}
                
                {/* Book Appointment Button */}
                <BookServiceButton
                  serviceId=""
                  serviceName="General Booking"
                  label="Book Appointment"
                  className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/10 hover:shadow-violet-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all rounded-xl ml-3 cursor-pointer text-xs font-semibold px-4 py-2 h-9 shrink-0"
                />
              </div>

              {/* Mobile Top Actions (Bottom bar handles primary navigation) */}
              <div className="flex items-center gap-1.5 md:hidden">
                {mounted && (
                  <>
                    <ThemeColorCustomizer />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={toggleTheme}
                      className="text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-lg"
                      aria-label="Toggle theme"
                    >
                      {theme === 'dark' ? (
                        <Sun className="h-5 w-5" />
                      ) : (
                        <Moon className="h-5 w-5" />
                      )}
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.nav>

    {/* Mobile Bottom Navigation Bar (4 Main Icons + Grid Drawer for More) */}
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm md:hidden"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed bottom-20 left-3 right-3 rounded-2xl border border-border bg-background/95 backdrop-blur-xl p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Explore Portfolio</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg hover:bg-foreground/10 text-muted-foreground"
                aria-label="Close navigation grid"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'About', sectionId: 'about', Icon: User, color: 'text-violet-500 bg-violet-500/10' },
                { label: 'Skills', sectionId: 'skills', Icon: Cpu, color: 'text-cyan-500 bg-cyan-500/10' },
                { label: 'Certificates', sectionId: 'certificates', Icon: Award, color: 'text-amber-500 bg-amber-500/10' },
                { label: 'Blog', sectionId: 'blog', Icon: BookOpen, color: 'text-emerald-500 bg-emerald-500/10' },
              ].map(({ label, sectionId, Icon, color }) => {
                const active = mounted && activeSection === sectionId;
                return (
                  <button
                    key={sectionId}
                    type="button"
                    onClick={() => handleNavClick(sectionId)}
                    className={cn(
                      'flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer',
                      active
                        ? 'border-primary/50 bg-primary/10 text-foreground font-semibold'
                        : 'border-border/70 bg-card/60 hover:bg-foreground/5 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', color)}>
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs font-semibold">{label}</span>
                  </button>
                );
              })}
            </div>
            <BookServiceButton
              serviceId=""
              serviceName="General Booking"
              label="Book Appointment"
              onClick={() => setIsOpen(false)}
              className="w-full bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/15 rounded-xl py-2.5 text-xs font-semibold cursor-pointer h-10"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>

    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden border-t border-border/80 bg-background/90 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.08)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        {[
          { label: 'Home', sectionId: 'home', Icon: Home },
          { label: 'Projects', sectionId: 'projects', Icon: FolderKanban },
          { label: 'Services', sectionId: 'services', Icon: Briefcase },
          { label: 'Contact', sectionId: 'contact', Icon: Mail },
        ].map(({ label, sectionId, Icon }) => {
          const active = mounted && activeSection === sectionId;
          return (
            <button
              key={sectionId}
              type="button"
              onClick={() => handleNavClick(sectionId)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer',
                active ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <span className={cn('p-1.5 rounded-xl transition-all', active && 'bg-primary/15 text-primary')}>
                <Icon className="w-4 h-4" />
              </span>
              <span className="text-[10px] leading-none">{label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer',
            isOpen ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'
          )}
          aria-label="More navigation options"
        >
          <span className={cn('p-1.5 rounded-xl transition-all', isOpen && 'bg-primary/15 text-primary')}>
            <LayoutGrid className="w-4 h-4" />
          </span>
          <span className="text-[10px] leading-none">More</span>
        </button>
      </div>
    </nav>
    </>
  );
}
