'use client';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';

import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import ProjectDetail from './ProjectDetail';
import { API } from '@/lib/api-config';
import { ProjectsSkeleton } from '@/components/portfolio/SkeletonLoaders';
import {
  Eye,
  Heart,
  ExternalLink,
  Github,
  Star,
  Layers,
  X,
  ZoomIn,
} from 'lucide-react';

// ─── Re-export Project type ──────────────────────────────────────────────────
export interface Project {
  id: string;
  title: string;
  slug?: string;
  description: string;
  category: string;
  image: string;
  images?: string[];
  techStack: string[];
  features: string[];
  githubUrl: string;
  liveUrl: string;
  views: number;
  likes: number;
  featured: boolean;
  readme?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatNumber = (n: number): string => {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
};

const LIKED_KEY = 'portfolio_liked_projects';

function isProjectLiked(projectId: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const liked = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]') as string[];
    return liked.includes(projectId);
  } catch {
    return false;
  }
}

function setProjectLiked(projectId: string) {
  if (typeof window === 'undefined') return;
  try {
    const liked = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]') as string[];
    if (!liked.includes(projectId)) {
      liked.push(projectId);
      localStorage.setItem(LIKED_KEY, JSON.stringify(liked));
    }
  } catch {
    // Ignore localStorage errors
  }
}

// ─── ProjectCard ─────────────────────────────────────────────────────────────

function ProjectCard({
  project: initialProject,
  onSelect,
  onLike,
}: {
  project: Project;
  onSelect: () => void;
  onLike: (projectId: string) => Promise<number | null>;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [likes, setLikes] = useState(initialProject.likes);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setLiked(isProjectLiked(initialProject.id));
  }, [initialProject.id]);

  const [isLiking, setIsLiking] = useState(false);
  const [imageLightboxOpen, setImageLightboxOpen] = useState(false);
  const rectRef = useRef<DOMRect | null>(null);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    rectRef.current = e.currentTarget.getBoundingClientRect();
    setIsHovered(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    let rect = rectRef.current;
    if (!rect) {
      rect = e.currentTarget.getBoundingClientRect();
      rectRef.current = rect;
    }
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;
    e.currentTarget.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    rectRef.current = null;
    e.currentTarget.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    setIsHovered(false);
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (liked || isLiking) return;

    setIsLiking(true);
    setLiked(true);
    setProjectLiked(initialProject.id);
    // Optimistic update
    setLikes((prev) => prev + 1);

    try {
      const newCount = await onLike(initialProject.id);
      if (newCount !== null) {
        setLikes(newCount);
      }
    } catch {
      // Revert on error
      setLiked(false);
      setLikes((prev) => prev - 1);
      try {
        const likedProjects = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]') as string[];
        const filtered = likedProjects.filter((id: string) => id !== initialProject.id);
        localStorage.setItem(LIKED_KEY, JSON.stringify(filtered));
      } catch {
        // Ignore
      }
    } finally {
      setIsLiking(false);
    }
  };

  return (
    <>
      <div
        className="tilt-card glass-card rounded-2xl overflow-hidden cursor-pointer group"
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={onSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect();
          }
        }}
      >
      {/* Image area - click opens image lightbox */}
      <div
        className="relative h-48 overflow-hidden cursor-zoom-in"
        onClick={(e) => { e.stopPropagation(); setImageLightboxOpen(true); }}
      >
        <Image
          src={initialProject.image}
          alt={initialProject.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        {/* Gradient overlay on hover */}
        <div
          className={`absolute inset-0 bg-gradient-to-t from-background/80 via-background/30 to-transparent transition-opacity duration-300 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Zoom hint overlay */}
        <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="bg-black/40 backdrop-blur-sm rounded-full p-3">
            <ZoomIn className="size-5 text-white" />
          </div>
        </div>

        {/* Badges on image */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge
            variant="secondary"
            className="bg-background/50 text-foreground border-border backdrop-blur-sm text-[10px] px-2 py-0.5"
          >
            {initialProject.category}
          </Badge>
        </div>

        {initialProject.featured && (
          <div className="absolute top-3 right-3">
            <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-[10px] px-2 py-0.5 shadow-lg">
              <Star className="size-3 mr-0.5 fill-current" />
              Featured
            </Badge>
          </div>
        )}

        {/* Hover action buttons on image */}
        <div
          className={`absolute bottom-3 left-3 right-3 flex gap-2 transition-all duration-300 ${
            isHovered
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-4'
          }`}
        >
          {initialProject.liveUrl && (
            <Button
              asChild
              size="sm"
              className="w-full bg-foreground/20 backdrop-blur-sm text-foreground hover:bg-foreground/30 border border-foreground/30 text-xs h-8 flex-1"
            >
              <a
                href={initialProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="size-3 mr-1" />
                Live Demo
              </a>
            </Button>
          )}
          <Button
            asChild
            size="sm"
            variant="outline"
            className="w-full bg-foreground/10 backdrop-blur-sm text-foreground hover:bg-foreground/20 border-foreground/30 hover:border-foreground/50 hover:text-foreground text-xs h-8 flex-1"
          >
            <a
              href={initialProject.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <Github className="size-3 mr-1" />
              Source
            </a>
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-foreground mb-2 group-hover:dark:text-violet-400 group-hover:text-violet-600 transition-colors">
          <Link
            href={`/project/${initialProject.slug || initialProject.id}`}
            onClick={(e) => {
              e.stopPropagation();
              try {
                fetch(API.PROJECT_VIEW(initialProject.id), { method: 'POST' });
              } catch {}
            }}
          >
            {initialProject.title}
          </Link>
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
          {initialProject.description}
        </p>

        {/* Tech stack badges */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {initialProject.techStack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-violet-500/10 dark:text-violet-300 text-violet-700 border border-violet-500/20"
            >
              {tech}
            </span>
          ))}
          {initialProject.techStack.length > 4 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-muted text-muted-foreground border border-border">
              +{initialProject.techStack.length - 4}
            </span>
          )}
        </div>

        {/* Footer stats */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" />
              {formatNumber(initialProject.views)}
            </span>
            <button
              onClick={handleLike}
              disabled={liked || isLiking}
              className={`flex items-center gap-1 transition-all duration-200 ${
                liked
                  ? 'text-rose-500 dark:text-rose-400'
                  : 'text-muted-foreground hover:text-rose-500 dark:hover:text-rose-400'
              }`}
              aria-label={liked ? 'Already liked' : 'Like this project'}
            >
              <Heart className={`size-3.5 transition-transform duration-200 ${liked ? 'fill-current scale-110' : ''}`} />
              {formatNumber(likes)}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {initialProject.liveUrl && (
              <a
                href={initialProject.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs dark:text-violet-400 text-violet-600 hover:dark:text-violet-300 hover:text-violet-700 transition-colors font-medium flex items-center gap-1"
                onClick={(e) => e.stopPropagation()}
              >
                View
                <ExternalLink className="size-3" />
              </a>
            )}
            <Link
              href={`/project/${initialProject.slug || initialProject.id}`}
              onClick={(e) => {
                e.stopPropagation();
                try {
                  fetch(API.PROJECT_VIEW(initialProject.id), { method: 'POST' });
                } catch {}
              }}
              className="text-xs dark:text-violet-400 text-violet-600 hover:dark:text-violet-300 hover:text-violet-700 transition-colors font-medium flex items-center gap-1 cursor-pointer"
            >
              Details
              <ExternalLink className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>

      {/* Image Lightbox Dialog */}
      <Dialog open={imageLightboxOpen} onOpenChange={setImageLightboxOpen}>
        <DialogContent className="max-w-3xl p-0 bg-black/95 border-white/10 sm:max-w-[calc(100%-2rem)]" showCloseButton={false}>
          <DialogTitle className="sr-only">{initialProject.title} - Image Preview</DialogTitle>
          <div className="relative">
            <button
              onClick={() => setImageLightboxOpen(false)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              aria-label="Close image preview"
            >
              <X className="size-4" />
            </button>
            <div className="flex flex-col items-center justify-center p-4 pt-10 min-h-[40vh]">
              <div className="relative w-full h-[55vh] max-h-[70vh]">
                <Image
                  src={initialProject.image}
                  alt={initialProject.title}
                  fill
                  className="object-contain rounded-xl"
                  sizes="100vw"
                />
              </div>
              <p className="text-white/60 text-sm mt-3 font-medium">{initialProject.title}</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── ProjectsSection ─────────────────────────────────────────────────────────

interface ProjectsSectionProps {
  onNavigate?: (section: string) => void;
  limit?: number;
  hideHeader?: boolean;
  hideFilters?: boolean;
}

export default function ProjectsSection({ onNavigate, limit, hideHeader, hideFilters }: ProjectsSectionProps) {
  const router = useRouter();
  const portfolioData = usePortfolio();
  const projects = portfolioData?.projects || [];
  const isLoading = portfolioData?.loading;
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Extract categories dynamically from projects data
  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...cats.sort()];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    let result = projects;
    if (activeFilter !== 'All') {
      result = projects.filter((p) => p.category === activeFilter);
    }
    if (limit) {
      result = result.slice(0, limit);
    }
    return result;
  }, [activeFilter, projects, limit]);

  const handleLike = useCallback(async (projectId: string): Promise<number | null> => {
    try {
      const res = await fetch(API.PROJECT_LIKE(projectId), { method: 'POST' });
      if (!res.ok) return null;
      const data = await res.json();
      return data.likes;
    } catch {
      return null;
    }
  }, []);

  const handleSelectProject = useCallback(async (project: Project) => {
    // Increment views via API call before routing
    try {
      fetch(API.PROJECT_VIEW(project.id), { method: 'POST' });
    } catch {
      // Silently fail - view increment is non-critical
    }
    router.push(`/project/${project.slug || project.id}`);
  }, [router]);

  // Show skeleton while loading AND no data yet
  if (isLoading && projects.length === 0) {
    return <ProjectsSkeleton />;
  }

  return (
    <section id="projects" className="section-padding relative">
      <div className="container mx-auto max-w-7xl">
        {/* Section heading */}
        {!hideHeader && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 dark:text-violet-300 text-violet-600 text-sm font-medium mb-4">
              <Layers className="size-4" />
              My Work
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Featured{' '}
              <span className="gradient-text">Projects</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-base md:text-lg">
              A curated collection of projects that showcase my skills in AI, full-stack development, and creative problem-solving.
            </p>
          </motion.div>
        )}

        {/* Category filter tabs */}
        {!hideFilters && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-wrap gap-2 justify-center mb-10"
          >
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={activeFilter === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveFilter(cat)}
                className={`rounded-full transition-all duration-300 ${
                  activeFilter === cat
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 shadow-lg shadow-violet-500/25'
                    : 'hover:border-violet-500/50 dark:hover:text-violet-300 hover:text-violet-600'
                }`}
              >
                {cat}
              </Button>
            ))}
          </motion.div>
        )}

        {/* Projects grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{
                  duration: 0.4,
                  delay: idx * 0.08,
                  layout: { duration: 0.3 },
                }}
              >
                <ProjectCard
                  project={project}
                  onSelect={() => handleSelectProject(project)}
                  onLike={handleLike}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty state */}
        {filteredProjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <p className="text-muted-foreground text-lg">
              No projects found in this category.
            </p>
          </motion.div>
        )}

        {/* View All Button */}
        {limit && onNavigate && (
          <div className="mt-12 text-center">
            <Button 
              asChild
              className="bg-violet-600 hover:bg-violet-700 text-white rounded-full px-8 py-6 text-lg transition-transform hover:scale-105"
            >
              <Link href="/projects" onClick={() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })}>
                View All Projects
              </Link>
            </Button>
          </div>
        )}
      </div>

    </section>
  );
}
