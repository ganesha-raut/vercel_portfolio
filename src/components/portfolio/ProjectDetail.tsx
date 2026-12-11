'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { isPortfolioImageSource } from '@/lib/project-showcase';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  CheckCircle2,
  FileCode,
  Copy,
  Check,
  X,
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  Layers,
  Globe,
  Code2,
  Sparkles,
  RotateCw,
  Monitor,
  Tablet,
  Smartphone,
} from 'lucide-react';

import { API } from '@/lib/api-config';
import { usePortfolio } from '@/components/portfolio/PortfolioDataProvider';
import { ThemeToggle } from '@/components/portfolio/ThemeToggle';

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
  } catch {}
}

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
      className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-white/10 hover:bg-white/20 text-white/60 hover:text-white transition-colors z-10"
      aria-label="Copy code"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
    </button>
  );
}

// Shared README components for reuse
const readmeComponents: any = {
  code({ className, children, ...props }: any) {
    const match = /language-(\w+)/.exec(className || '');
    const codeString = String(children).replace(/\n$/, '');
    const isInline = !match && !codeString.includes('\n');
    if (isInline) {
      return (
        <code className="bg-violet-500/10 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 px-1.5 py-0.5 rounded text-[85%] font-mono border border-violet-500/20" {...props}>
          {children}
        </code>
      );
    }
    return (
      <div className="relative group my-5 rounded-xl overflow-hidden shadow-lg border border-white/5">
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1a1a2e] border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-400/80" />
              <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
              <span className="w-3 h-3 rounded-full bg-green-400/80" />
            </div>
            {match && <span className="text-xs text-white/40 font-mono ml-2">{match[1]}</span>}
          </div>
          <CopyButton text={codeString} />
        </div>
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={match ? match[1] : 'text'}
          PreTag="div"
          customStyle={{
            margin: 0,
            borderRadius: 0,
            padding: '1.25rem',
            fontSize: '0.85rem',
            background: '#0d1117',
            lineHeight: '1.6',
            overflowX: 'auto',
            maxWidth: '100%',
          }}
          {...props}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>
    );
  },
  h1: ({ children }: any) => (
    <h1 className="text-2xl md:text-3xl font-bold text-foreground border-b-2 border-violet-500/20 pb-3 mb-5 mt-8 first:mt-0 flex items-center gap-2">
      {children}
    </h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="text-xl md:text-2xl font-semibold text-foreground border-b border-border/60 pb-2.5 mb-4 mt-8 flex items-center gap-2">
      {children}
    </h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="text-base md:text-lg font-semibold text-foreground mb-3 mt-6">{children}</h3>
  ),
  h4: ({ children }: any) => (
    <h4 className="text-sm font-semibold text-foreground mb-2 mt-4">{children}</h4>
  ),
  p: ({ children }: any) => (
    <p className="text-foreground/85 leading-7 mb-4">{children}</p>
  ),
  ul: ({ children }: any) => (
    <ul className="list-none pl-0 mb-4 space-y-1.5">{children}</ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal pl-6 mb-4 space-y-1.5 text-foreground/85">{children}</ol>
  ),
  li: ({ children }: any) => (
    <li className="flex items-start gap-2.5 text-foreground/85 leading-7">
      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
      <span>{children}</span>
    </li>
  ),
  blockquote: ({ children }: any) => (
    <blockquote className="relative border-l-4 border-violet-500 pl-5 py-3 my-5 text-foreground/70 bg-violet-500/5 rounded-r-xl overflow-hidden">
      <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-l" />
      {children}
    </blockquote>
  ),
  a: ({ href, children }: any) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 underline underline-offset-2 transition-colors font-medium"
    >
      {children}
    </a>
  ),
  table: ({ children }: any) => (
    <div className="overflow-x-auto mb-5 rounded-xl border border-border shadow-sm">
      <table className="w-full border-collapse">{children}</table>
    </div>
  ),
  thead: ({ children }: any) => (
    <thead className="bg-violet-500/5 border-b border-border">{children}</thead>
  ),
  th: ({ children }: any) => (
    <th className="px-4 py-3 text-left text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider border-r border-border/30 last:border-r-0">
      {children}
    </th>
  ),
  td: ({ children }: any) => (
    <td className="px-4 py-2.5 text-sm text-foreground/80 border-r border-border/20 border-b border-border/20 last:border-r-0">
      {children}
    </td>
  ),
  hr: () => (
    <div className="my-8 flex items-center gap-3">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="w-1.5 h-1.5 rounded-full bg-violet-500/40" />
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
    </div>
  ),
  strong: ({ children }: any) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }: any) => (
    <em className="italic text-foreground/80">{children}</em>
  ),
  img: ({ src, alt, ...props }: any) => {
    const isBadge = src?.includes('badge') || src?.includes('shields.io') || src?.includes('img.shields.io');
    if (isBadge) {
      return (
        <img
          src={src || ''}
          alt={alt || ''}
          className="inline-block align-middle my-1 mx-0.5 max-h-6 h-auto"
          loading="lazy"
          {...props}
        />
      );
    }
    return (
      <span className="block my-6 text-center">
        <img
          src={src || ''}
          alt={alt || ''}
          className="inline-block max-w-full rounded-xl border border-border shadow-lg"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          {...props}
        />
        {alt && <span className="block text-xs text-muted-foreground text-center mt-2 italic">{alt}</span>}
      </span>
    );
  },
};

interface ProjectDetailProps {
  project?: Project;
  projectId?: string;
  onBack: () => void;
}

export default function ProjectDetail({ project, projectId, onBack }: ProjectDetailProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeThumb, setActiveThumb] = useState(0);
  const [activeTab, setActiveTab] = useState<'readme' | 'sandbox'>('readme');
  const [sandboxViewport, setSandboxViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [iframeKey, setIframeKey] = useState(0);
  const [iframeLoading, setIframeLoading] = useState(true);
  const portfolioData = usePortfolio();
  const allProjects = portfolioData?.projects || [];
  const currentProject = project || allProjects.find((p) => p.id === projectId);

  const [likes, setLikes] = useState(currentProject?.likes ?? 0);
  const [liked, setLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    if (currentProject) {
      setLiked(isProjectLiked(currentProject.id));
      setLikes(currentProject.likes);
    }
  }, [currentProject?.id, currentProject?.likes]);

  // Update browser tab title dynamically with the project title
  useEffect(() => {
    if (currentProject?.title) {
      const originalTitle = document.title;
      document.title = `${currentProject.title} | Ganesh Raut Project`;
      return () => {
        document.title = originalTitle;
      };
    }
  }, [currentProject?.title]);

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
      setLiked(false);
      setLikes((prev) => prev - 1);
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

  const gallery = (currentProject.images ?? []).filter(isPortfolioImageSource);
  const cover = isPortfolioImageSource(currentProject.image) ? currentProject.image : '/ganesharautlogo.png';
  const allImages = gallery.length ? gallery : [cover];
  const activeImage = allImages[activeThumb] ?? allImages[0];

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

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
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="pt-16"
    >
      {/* Header containing ONLY Back Button, Title, and ThemeToggle */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Button
            onClick={onBack}
            variant="outline"
            size="sm"
            className="rounded-full border-border bg-card/40 backdrop-blur-xs text-muted-foreground hover:text-foreground hover:border-violet-500/40 hover:bg-violet-500/5 transition-all gap-2 group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Projects</span>
          </Button>
          <span className="text-sm font-bold gradient-text tracking-tight max-w-[200px] sm:max-w-xs md:max-w-md truncate">
            {currentProject.title}
          </span>
          <ThemeToggle />
        </div>
      </header>

      {/* ── Hero Banner ─────────────────────────────────────── */}
      <div className="relative w-full h-72 md:h-96 overflow-hidden bg-slate-950/40 flex items-center justify-center pt-16">
        {/* Blurred backdrop image for premium visual showcase */}
        <div className="absolute inset-0 filter blur-xl opacity-30 scale-105 pointer-events-none">
          <Image
            src={activeImage}
            unoptimized={activeImage.startsWith('http:')}
            alt=""
            fill
            className="object-cover"
            sizes="100vw"
            priority
          />
        </div>

        <div className="relative z-10 w-full h-full p-4 flex items-center justify-center">
          <Image
            src={activeImage}
            unoptimized={activeImage.startsWith('http:')}
            alt={currentProject.title}
            fill
            className="object-contain p-4 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 80vw"
            priority
          />
        </div>
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-transparent z-10 pointer-events-none" />

        {/* Floating badge */}
        {currentProject.featured && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="absolute top-5 right-5 z-20"
          >
            <Badge className="bg-gradient-to-r from-amber-400 to-orange-500 text-white border-0 shadow-xl shadow-amber-500/30 text-xs px-3 py-1 backdrop-blur-sm">
              <Star className="size-3 mr-1 fill-current" />
              Featured Project
            </Badge>
          </motion.div>
        )}

        {/* Zoom button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          onClick={() => openLightbox(activeThumb)}
          className="absolute bottom-5 right-5 p-2.5 rounded-xl bg-background/60 backdrop-blur-md border border-white/10 text-white hover:bg-background/80 transition-all z-20"
          aria-label="View full image"
        >
          <ZoomIn className="size-5" />
        </motion.button>

        {/* Thumbnail strip (if multiple images) */}
        {allImages.length > 1 && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20">
            {allImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveThumb(idx)}
                className={`relative w-14 h-10 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                  activeThumb === idx
                    ? 'border-violet-400 scale-105 shadow-lg shadow-violet-500/30'
                    : 'border-white/20 opacity-60 hover:opacity-100'
                }`}
              >
                <Image
                  src={img}
                  unoptimized={img.startsWith('http:')}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="56px"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Main Content ────────────────────────────────────── */}
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">

          {/* ── Left Column ─────────────────────────────────── */}
          <div className="min-w-0 w-full overflow-hidden">
            {/* Project Title & Meta */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8"
            >
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/20 text-xs px-2.5 py-0.5">
                  <Layers className="size-3 mr-1" />
                  {currentProject.category}
                </Badge>
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
                <span className="gradient-text">{currentProject.title}</span>
              </h1>

              <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-6 max-w-2xl">
                {currentProject.description}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                {currentProject.liveUrl && (
                  <Button asChild className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-xl hover:shadow-violet-500/25 hover:scale-105 transition-all duration-200 gap-2 px-5">
                    <a href={currentProject.liveUrl} target="_blank" rel="noopener noreferrer">
                      <Globe className="size-4" />
                      Live Demo
                      <ExternalLink className="size-3.5" />
                    </a>
                  </Button>
                )}
                <Button variant="outline" asChild className="gap-2 border-border hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-500/5 transition-all px-5">
                  <a href={currentProject.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Github className="size-4" />
                    Source Code
                  </a>
                </Button>
              </div>

              {/* Tech Stack */}
              <div className="flex flex-wrap gap-2">
                {currentProject.techStack.map((tech, i) => (
                  <motion.span
                    key={tech}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 + i * 0.04 }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-br from-violet-500/10 to-cyan-500/10 dark:text-violet-300 text-violet-700 border border-violet-500/20 hover:border-violet-500/40 hover:scale-105 transition-all cursor-default"
                  >
                    <Code2 className="size-3" />
                    {tech}
                  </motion.span>
                ))}
              </div>
            </motion.div>

            {/* ── README & Live Sandbox Section ─────────────────────────────── */}
            <motion.div id="project-documentation"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8 scroll-mt-24"
            >
              {/* Tabs selector */}
              {currentProject.liveUrl && (
                <div className="flex border-b border-border mb-6 gap-2">
                  <button
                    onClick={() => setActiveTab('readme')}
                    className={`px-4 py-2 text-sm font-semibold transition-all cursor-pointer relative ${
                      activeTab === 'readme'
                        ? 'text-violet-600 dark:text-violet-400'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    Documentation
                    {activeTab === 'readme' && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500 rounded-full" />
                    )}
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('sandbox');
                      setIframeLoading(true);
                      setIframeKey((k) => k + 1);
                    }}
                    className={`px-4 py-2 text-sm font-semibold transition-all cursor-pointer relative flex items-center gap-1.5 ${
                      activeTab === 'sandbox'
                        ? 'text-violet-600 dark:text-violet-400'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span>Live Sandbox</span>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    {activeTab === 'sandbox' && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-violet-500 rounded-full" />
                    )}
                  </button>
                </div>
              )}

              {activeTab === 'readme' || !currentProject.liveUrl ? (
                /* GitHub-style README Card */
                <div className="rounded-2xl border border-border bg-muted/40 overflow-hidden">
                  <div className="flex items-center gap-3 px-5 py-3 border-b border-border">
                    <div className="flex gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-red-400/60" />
                      <span className="w-3 h-3 rounded-full bg-yellow-400/60" />
                      <span className="w-3 h-3 rounded-full bg-green-400/60" />
                    </div>
                    <div className="flex items-center gap-2 ml-2">
                      <FileCode className="size-4 text-violet-500" />
                      <span className="text-sm font-semibold text-foreground">README.md</span>
                    </div>
                    <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                      <Sparkles className="size-3 text-violet-400" />
                      <span>Markdown</span>
                    </div>
                  </div>

                  {/* README Content */}
                  <div className="bg-card p-6 md:p-10 rounded-b-2xl border-x border-b border-border">
                    <div className="readme-preview">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                        components={readmeComponents}
                      >
                        {readmeContent}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              ) : (
                /* Live Sandbox Browser Container */
                <div className="rounded-2xl border border-border overflow-hidden bg-background">
                  {/* Browser Header Panel */}
                  <div className="bg-muted/40 border-b border-border px-4 py-3 flex items-center justify-between gap-3 flex-wrap md:flex-nowrap">
                    {/* Dots & Nav controls */}
                    <div className="flex items-center gap-4">
                      <div className="flex gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-red-400/60" />
                        <span className="w-3 h-3 rounded-full bg-yellow-400/60" />
                        <span className="w-3 h-3 rounded-full bg-green-400/60" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            setIframeLoading(true);
                            setIframeKey((k) => k + 1);
                          }}
                          className="p-1 rounded-md hover:bg-foreground/5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                          title="Refresh"
                        >
                          <RotateCw className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Address Bar */}
                    <div className="flex-1 min-w-[200px] bg-background border border-border rounded-lg px-3 py-1 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="truncate">{currentProject.liveUrl}</span>
                      </div>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(currentProject.liveUrl);
                        }}
                        className="p-0.5 rounded-md hover:bg-foreground/5 hover:text-foreground transition-colors cursor-pointer"
                        title="Copy Address"
                      >
                        <Copy className="size-3" />
                      </button>
                    </div>

                    {/* Viewport controls & External Link */}
                    <div className="flex items-center gap-2">
                      <div className="bg-muted border border-border rounded-lg p-0.5 flex gap-0.5">
                        <button
                          onClick={() => setSandboxViewport('desktop')}
                          className={`p-1 rounded-md transition-all cursor-pointer ${
                            sandboxViewport === 'desktop'
                              ? 'bg-background text-violet-600 dark:text-violet-400 shadow-xs'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                          title="Desktop View"
                        >
                          <Monitor className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setSandboxViewport('tablet')}
                          className={`p-1 rounded-md transition-all cursor-pointer ${
                            sandboxViewport === 'tablet'
                              ? 'bg-background text-violet-600 dark:text-violet-400 shadow-xs'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                          title="Tablet View"
                        >
                          <Tablet className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setSandboxViewport('mobile')}
                          className={`p-1 rounded-md transition-all cursor-pointer ${
                            sandboxViewport === 'mobile'
                              ? 'bg-background text-violet-600 dark:text-violet-400 shadow-xs'
                              : 'text-muted-foreground hover:text-foreground'
                          }`}
                          title="Mobile View"
                        >
                          <Smartphone className="size-3.5" />
                        </button>
                      </div>

                      <Button asChild size="sm" variant="ghost" className="h-8 w-8 p-0 cursor-pointer text-muted-foreground hover:text-foreground">
                        <a href={currentProject.liveUrl} target="_blank" rel="noopener noreferrer" title="Open in new window">
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    </div>
                  </div>

                  {/* Browser Body Screen */}
                  <div className="bg-[#1a1a2e]/5 dark:bg-black/40 p-4 md:p-6 flex flex-col items-center justify-start min-h-[550px] h-[720px] relative overflow-hidden">
                    {/* Security policy fallback warning banner */}
                    <div className="w-full bg-amber-500/10 border border-amber-500/20 rounded-xl p-3.5 mb-4 text-xs text-amber-600 dark:text-amber-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0">
                      <div>
                        <span className="font-bold mr-1">⚠️ Embedding Note:</span>
                        If the screen below is blocked or blank, it is due to the project domain&apos;s security policy (<code>X-Frame-Options: SAMEORIGIN</code>). You can open it directly.
                      </div>
                      <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700 text-white border-0 shrink-0 self-end sm:self-auto cursor-pointer">
                        <a href={currentProject.liveUrl} target="_blank" rel="noopener noreferrer">
                          Open Direct Demo
                        </a>
                      </Button>
                    </div>

                    <div className="relative w-full flex-1 flex items-center justify-center overflow-hidden">
                      {iframeLoading && (
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-xs flex flex-col items-center justify-center z-20 gap-3">
                          <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                          <span className="text-xs text-muted-foreground font-semibold">Connecting to Sandbox Demo...</span>
                        </div>
                      )}
                      <iframe
                        key={iframeKey}
                        src={currentProject.liveUrl}
                        onLoad={() => setIframeLoading(false)}
                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                        className={`h-full border border-border/50 bg-background shadow-2xl transition-all duration-300 ${
                          sandboxViewport === 'desktop'
                            ? 'w-full rounded-xl'
                            : sandboxViewport === 'tablet'
                            ? 'w-[768px] rounded-2xl'
                            : 'w-[375px] rounded-3xl'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          {/* ── Right Sidebar ───────────────────────────────── */}
          <div>
            <div className="sticky top-8 space-y-4">

              {/* Stats Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="glass-card rounded-2xl p-5"
              >
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Project Stats</h3>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  {/* Views */}
                  <div className="flex flex-col items-center justify-center p-3 rounded-xl bg-blue-500/5 border border-blue-500/10">
                    <Eye className="size-5 text-blue-500 mb-1" />
                    <span className="text-lg font-bold text-foreground">{formatNumber(currentProject.views)}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Views</span>
                  </div>
                  {/* Likes */}
                  <button
                    onClick={handleLike}
                    disabled={liked || isLiking}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-300 ${
                      liked
                        ? 'bg-rose-500/10 border-rose-500/20 text-rose-500'
                        : 'bg-rose-500/5 border-rose-500/10 text-muted-foreground hover:bg-rose-500/10 hover:border-rose-500/20 hover:text-rose-500'
                    }`}
                  >
                    <Heart className={`size-5 mb-1 transition-all duration-200 ${liked ? 'fill-current scale-110' : ''}`} />
                    <span className="text-lg font-bold">{formatNumber(likes)}</span>
                    <span className="text-[10px] uppercase tracking-wide">{liked ? 'Liked!' : 'Likes'}</span>
                  </button>
                </div>

                {/* Progress bar decoration */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Popularity</span>
                    <span>{Math.min(100, Math.round((likes / (likes + currentProject.views + 1)) * 1000))}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.round((likes / (likes + currentProject.views + 1)) * 1000))}%` }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                    />
                  </div>
                </div>
              </motion.div>

              {/* Links Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-card rounded-2xl p-5"
              >
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Links</h3>
                <div className="space-y-2.5">
                  {currentProject.liveUrl && (
                    <a
                      href={currentProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-xl bg-violet-500/5 border border-violet-500/10 hover:bg-violet-500/10 hover:border-violet-500/30 transition-all group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center shrink-0">
                        <Globe className="size-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground">Live Demo</p>
                        <p className="text-[10px] text-muted-foreground truncate">{currentProject.liveUrl}</p>
                      </div>
                      <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-violet-500 transition-colors" />
                    </a>
                  )}
                  <a
                    href={currentProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border hover:bg-muted/60 hover:border-border/80 transition-all group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-foreground/10 flex items-center justify-center shrink-0">
                      <Github className="size-4 text-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground">Source Code</p>
                      <p className="text-[10px] text-muted-foreground truncate">{currentProject.githubUrl}</p>
                    </div>
                    <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  </a>
                </div>
              </motion.div>

              {/* Features Card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
                className="glass-card rounded-2xl p-5"
              >
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-emerald-500" />
                  Features
                </h3>
                <ul className="space-y-2">
                  {currentProject.features.map((feat, i) => (
                    <motion.li
                      key={feat}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.04 }}
                      className="flex items-start gap-2.5 text-sm text-foreground/80"
                    >
                      <CheckCircle2 className="size-3.5 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              {/* Image Gallery Strip */}
              {allImages.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="glass-card rounded-2xl p-5"
                >
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Screenshots</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {allImages.map((img, idx) => (
                      <button
                        key={idx}
                        className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all group ${
                          activeThumb === idx ? 'border-violet-500' : 'border-border hover:border-violet-500/50'
                        }`}
                        onClick={() => { setActiveThumb(idx); openLightbox(idx); }}
                      >
                        <Image
                          src={img}
                          unoptimized={img.startsWith('http:')}
                          alt={`Screenshot ${idx + 1}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          sizes="(max-width: 768px) 50vw, 30vw"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center z-10">
                          <ZoomIn className="size-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── Lightbox ────────────────────────────────────────── */}
      <AnimatePresence>
        {lightboxOpen && (
          <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
            <DialogContent className="max-w-5xl p-0 bg-black/97 border-white/10 sm:max-w-[calc(100%-2rem)]" showCloseButton={false}>
              <DialogTitle className="sr-only">{currentProject.title} - Image {lightboxIndex + 1}</DialogTitle>
              <div className="relative">
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Close lightbox"
                >
                  <X className="size-5" />
                </button>

                <div className="flex items-center justify-center min-h-[60vh] max-h-[85vh] p-6">
                  <div className="relative w-full h-[78vh]">
                    <Image
                      src={allImages[lightboxIndex] ?? activeImage}
                      unoptimized={(allImages[lightboxIndex] ?? activeImage).startsWith('http:')}
                      alt={`${currentProject.title} - ${lightboxIndex + 1}`}
                      fill
                      className="object-contain rounded-xl shadow-2xl"
                      sizes="100vw"
                    />
                  </div>
                </div>

                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setLightboxIndex((p) => (p > 0 ? p - 1 : allImages.length - 1))}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="size-5" />
                    </button>
                    <button
                      onClick={() => setLightboxIndex((p) => (p < allImages.length - 1 ? p + 1 : 0))}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                      aria-label="Next image"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
                      {allImages.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setLightboxIndex(i)}
                          className={`h-1.5 rounded-full transition-all ${i === lightboxIndex ? 'w-6 bg-violet-400' : 'w-1.5 bg-white/30 hover:bg-white/50'}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
