'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ArrowLeft,
  ExternalLink,
  Github,
  Eye,
  Heart,
  Star,
  CheckCircle,
  FileCode,
  Copy,
  Check,
  X,
} from 'lucide-react';
import { projects as fallbackProjects } from '@/lib/portfolio-data';
import { API } from '@/lib/api-config';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';

export interface Project {
  id: string;
  title: string;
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

// Copy button for code blocks
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className="absolute top-3 right-3 p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors"
      aria-label="Copy code"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}

interface ProjectDetailProps {
  project?: Project;
  projectId?: string;
  onBack: () => void;
}

export default function ProjectDetail({ project, projectId, onBack }: ProjectDetailProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const portfolioData = usePortfolio();
  const allProjects = portfolioData?.projects || fallbackProjects;

  // Find project by ID if project prop not provided
  const currentProject = project || allProjects.find((p) => p.id === projectId);

  // Like state
  const [likes, setLikes] = useState(currentProject?.likes ?? 0);
  const [liked, setLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  // Initialize liked state from localStorage on mount
  useEffect(() => {
    if (currentProject) {
      setLiked(isProjectLiked(currentProject.id));
      setLikes(currentProject.likes);
    }
  }, [currentProject?.id, currentProject?.likes]);

  const handleLike = useCallback(async () => {
    if (!currentProject || liked || isLiking) return;

    setIsLiking(true);
    setLiked(true);
    setProjectLiked(currentProject.id);
    setLikes((prev) => prev + 1);

    try {
      const res = await fetch(API.PROJECT_LIKE(currentProject.id), { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setLikes(data.likes);
      }
    } catch {
      // Revert on error
      setLiked(false);
      setLikes((prev) => prev - 1);
      try {
        const likedProjects = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]') as string[];
        const filtered = likedProjects.filter((id: string) => id !== currentProject.id);
        localStorage.setItem(LIKED_KEY, JSON.stringify(filtered));
      } catch {
        // Ignore
      }
    } finally {
      setIsLiking(false);
    }
  }, [currentProject, liked, isLiking]);

  if (!currentProject) {
    return (
      <div className="section-padding flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-muted-foreground text-lg mb-4">Project not found</p>
          <Button onClick={onBack} variant="outline">Go Back</Button>
        </div>
      </div>
    );
  }

  const allImages = currentProject.images && currentProject.images.length > 0
    ? currentProject.images
    : [currentProject.image];

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  // Generate a default readme if none exists
  const readmeContent = currentProject.readme || `# ${currentProject.title}

${currentProject.description}

## Features

${currentProject.features.map((f) => `- ${f}`).join('\n')}

## Tech Stack

${currentProject.techStack.map((t) => `- **${t}**`).join('\n')}

## Getting Started

\`\`\`bash
git clone ${currentProject.githubUrl}
npm install
npm run dev
\`\`\`

## License

MIT © Ganesh`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="section-padding"
    >
      <div className="container mx-auto max-w-5xl relative">
        {/* Close button - top right */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="fixed top-6 right-6 z-50"
        >
          <button
            onClick={onBack}
            className="flex items-center justify-center w-11 h-11 rounded-full bg-background/80 backdrop-blur-sm border border-border shadow-lg hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive transition-all duration-200 text-muted-foreground"
            aria-label="Close project detail"
          >
            <X className="size-5" />
          </button>
        </motion.div>

        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-6 text-muted-foreground hover:text-foreground group"
          >
            <ArrowLeft className="size-4 mr-2 transition-transform group-hover:-translate-x-1" />
            Back to Projects
          </Button>
        </motion.div>

        {/* Image Gallery */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mb-8"
        >
          <Carousel
            opts={{
              align: 'start',
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {allImages.map((img, idx) => (
                <CarouselItem key={idx} className="md:basis-2/3 lg:basis-1/2">
                  <div
                    className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group"
                    onClick={() => openLightbox(idx)}
                  >
                    <img
                      src={img}
                      alt={`${currentProject.title} screenshot ${idx + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 backdrop-blur-sm rounded-full p-3">
                        <ExternalLink className="size-6 text-white" />
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {allImages.length > 1 && (
              <>
                <CarouselPrevious className="left-2 bg-background/80 backdrop-blur-sm border-border hover:bg-background" />
                <CarouselNext className="right-2 bg-background/80 backdrop-blur-sm border-border hover:bg-background" />
              </>
            )}
          </Carousel>

          {/* Thumbnail navigation */}
          {allImages.length > 1 && (
            <div className="flex gap-3 mt-4 justify-center">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => openLightbox(idx)}
                  className="w-20 h-14 rounded-lg overflow-hidden border-2 border-transparent hover:border-violet-500/50 transition-colors focus:outline-none focus:border-violet-500"
                >
                  <img
                    src={img}
                    alt={`Thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Project Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground">
              {currentProject.title}
            </h1>
            <Badge
              variant="secondary"
              className="bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/20"
            >
              {currentProject.category}
            </Badge>
            {currentProject.featured && (
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg shadow-amber-500/20">
                <Star className="size-3 mr-1 fill-current" />
                Featured
              </Badge>
            )}
          </div>

          <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-6">
            {currentProject.description}
          </p>

          {/* Tech Stack */}
          <div className="flex flex-wrap gap-2 mb-6">
            {currentProject.techStack.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium bg-violet-500/10 dark:text-violet-300 text-violet-700 border border-violet-500/20"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Links and Stats Row */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex gap-3">
              <a href={currentProject.githubUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-2 border-border hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400">
                  <Github className="size-4" />
                  Source Code
                </Button>
              </a>
              {currentProject.liveUrl && (
                <a href={currentProject.liveUrl} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" className="gap-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25">
                    <ExternalLink className="size-4" />
                    Live Demo
                  </Button>
                </a>
              )}
            </div>
            <div className="w-px h-6 bg-border hidden sm:block" />
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Eye className="size-4" />{formatNumber(currentProject.views)} views</span>
              <button
                onClick={handleLike}
                disabled={liked || isLiking}
                className={`flex items-center gap-1.5 transition-all duration-200 rounded-md px-2 py-1 -ml-2 hover:bg-rose-500/10 ${
                  liked
                    ? 'text-rose-500 dark:text-rose-400'
                    : 'text-muted-foreground hover:text-rose-500 dark:hover:text-rose-400'
                }`}
                aria-label={liked ? 'Already liked' : 'Like this project'}
              >
                <Heart className={`size-4 transition-transform duration-200 ${liked ? 'fill-current scale-110' : ''}`} />
                {formatNumber(likes)} likes
              </button>
            </div>
          </div>
        </motion.div>

        {/* README.md Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-8"
        >
          <div className="glass-card rounded-t-xl border-b-0 overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/50">
              <FileCode className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">README.md</span>
            </div>
          </div>
          <div className="glass-card rounded-t-none border-t-0 p-6 md:p-8">
            <div className="readme-preview text-foreground">
              <ReactMarkdown
                components={{
                  code({ className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeString = String(children).replace(/\n$/, '');
                    const isInline = !match && !codeString.includes('\n');
                    if (isInline) {
                      return <code className={className} {...props}>{children}</code>;
                    }
                    return (
                      <div className="relative group my-4">
                        {match && (
                          <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e1e] rounded-t-lg border-b border-white/10">
                            <span className="text-xs text-white/50 font-mono">{match[1]}</span>
                            <CopyButton text={codeString} />
                          </div>
                        )}
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match ? match[1] : 'text'}
                          PreTag="div"
                          customStyle={{
                            margin: 0,
                            borderRadius: match ? '0 0 8px 8px' : '8px',
                            padding: '1rem',
                            fontSize: '0.875rem',
                            background: '#1e1e1e',
                          }}
                          {...props}
                        >
                          {codeString}
                        </SyntaxHighlighter>
                        {!match && <CopyButton text={codeString} />}
                      </div>
                    );
                  },
                  h1: ({ children }) => <h1 className="text-2xl md:text-3xl font-bold text-foreground border-b border-border pb-2 mb-4 mt-6 first:mt-0">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl md:text-2xl font-semibold text-foreground border-b border-border pb-2 mb-3 mt-8">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-semibold text-foreground mb-2 mt-6">{children}</h3>,
                  p: ({ children }) => <p className="text-foreground/90 leading-7 mb-4">{children}</p>,
                  ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1 text-foreground/90">{children}</ul>,
                  ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1 text-foreground/90">{children}</ol>,
                  li: ({ children }) => <li className="leading-7">{children}</li>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-violet-500/40 pl-4 py-1 my-4 text-muted-foreground italic bg-violet-500/5 rounded-r-md">{children}</blockquote>,
                  a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 underline underline-offset-2 transition-colors">{children}</a>,
                  table: ({ children }) => <div className="overflow-x-auto mb-4 rounded-lg border border-border"><table className="w-full">{children}</table></div>,
                  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
                  th: ({ children }) => <th className="px-4 py-2 text-left text-sm font-semibold text-foreground border-b border-border">{children}</th>,
                  td: ({ children }) => <td className="px-4 py-2 text-sm text-foreground/90 border-b border-border/50">{children}</td>,
                  hr: () => <hr className="border-border my-6" />,
                  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                }}
              >
                {readmeContent}
              </ReactMarkdown>
            </div>
          </div>
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="glass-card rounded-xl p-6 md:p-8">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
              <CheckCircle className="size-5 text-emerald-500" />
              Features
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {currentProject.features.map((feature, idx) => (
                <motion.div
                  key={feature}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + idx * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 hover:bg-emerald-500/10 transition-colors"
                >
                  <CheckCircle className="size-4 text-emerald-500 shrink-0" />
                  <span className="text-sm text-foreground/90">{feature}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Lightbox Dialog */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl p-0 bg-black/95 border-white/10 sm:max-w-[calc(100%-2rem)]" showCloseButton={false}>
          <DialogTitle className="sr-only">{currentProject.title} - Image {lightboxIndex + 1}</DialogTitle>
          <div className="relative">
            <button onClick={() => setLightboxOpen(false)} className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors" aria-label="Close lightbox">
              <X className="size-5" />
            </button>
            <div className="flex items-center justify-center min-h-[50vh] max-h-[80vh] p-4">
              <img src={allImages[lightboxIndex]} alt={`${currentProject.title} - Image ${lightboxIndex + 1}`} className="max-w-full max-h-[75vh] object-contain rounded-lg" />
            </div>
            {allImages.length > 1 && (
              <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4">
                <button onClick={() => setLightboxIndex((prev) => prev > 0 ? prev - 1 : allImages.length - 1)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors" aria-label="Previous image">
                  <ArrowLeft className="size-5" />
                </button>
                <span className="text-sm text-white/60 font-medium">{lightboxIndex + 1} / {allImages.length}</span>
                <button onClick={() => setLightboxIndex((prev) => prev < allImages.length - 1 ? prev + 1 : 0)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors" aria-label="Next image">
                  <ArrowLeft className="size-5 rotate-180" />
                </button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
