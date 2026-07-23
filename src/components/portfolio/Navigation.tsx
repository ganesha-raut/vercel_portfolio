'use client';

import { useState, useCallback, useSyncExternalStore } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, Sun, Moon, Terminal, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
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

              {/* Mobile Menu */}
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

                <Sheet open={isOpen} onOpenChange={setIsOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-foreground hover:bg-foreground/10 rounded-lg"
                      aria-label="Open menu"
                    >
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="right"
                    className="w-72 bg-background border-border"
                  >
                    <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                    <div className="flex flex-col gap-2 mt-8">
                      {/* Logo in mobile menu */}
                      <Link
                        href="/"
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2 mb-6 px-2 group"
                      >
                        <div className="relative w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center">
                          <Image src="/favicon.png" alt="Logo" fill className="object-cover" sizes="36px" />
                        </div>
                        <span className="text-xl font-bold gradient-text">
                          {personalInfo.name}
                        </span>
                      </Link>

                      {/* Nav items */}
                      {navItems.map((item, index) => {
                        const sectionId = item.href.replace('#', '');
                        const isActive = mounted && activeSection === sectionId;

                        return (
                          <motion.div
                            key={item.href}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <Link
                              href={sectionId === 'home' ? '/' : `/${sectionId}`}
                              onClick={() => {
                                setIsOpen(false);
                                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                              }}
                              className={cn(
                                'flex items-center px-4 py-3 rounded-xl text-base font-medium transition-all duration-300 w-full text-left',
                                isActive
                                  ? 'bg-primary/10 text-foreground'
                                  : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
                              )}
                            >
                              {item.label}
                            </Link>
                          </motion.div>
                        );
                      })}

                      {/* Book Appointment Button for Mobile */}
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: navItems.length * 0.05 }}
                        className="mt-4 px-2"
                      >
                        <BookServiceButton
                          serviceId=""
                          serviceName="General Booking"
                          label="Book Appointment"
                          onClick={() => setIsOpen(false)}
                          className="w-full bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/10 hover:shadow-violet-500/25 transition-all rounded-xl py-4 text-sm font-semibold cursor-pointer h-11 shrink-0"
                        />
                      </motion.div>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
