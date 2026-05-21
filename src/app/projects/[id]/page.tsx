import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/db';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, CheckCircle, ExternalLink, Github } from 'lucide-react';
import { ProjectInteractiveDetails } from '@/components/portfolio/ProjectInteractiveDetails';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/portfolio/ThemeToggle';

interface PageProps {
  params: Promise<{ id: string }>;
}

function safeJsonParse<T>(jsonString: string, defaultValue: T): T {
  if (!jsonString) return defaultValue;
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return defaultValue;
  }
}

// Pre-render dynamic project paths during build time
export async function generateStaticParams() {
  try {
    const items = await db.project.findMany({ select: { id: true } });
    return items.map((item) => ({ id: item.id }));
  } catch (error) {
    console.error('Failed to generate static params for projects:', error);
    return [];
  }
}

// Generate dynamic SEO metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await db.project.findUnique({ where: { id } });

  if (!project) {
    return {
      title: 'Project Not Found | Ganesh Raut Portfolio',
      description: 'The requested Ganesh Raut portfolio project was not found.',
    };
  }

  const techStack = safeJsonParse<string[]>(project.techStack, []);

  return {
    title: `${project.title} | Ganesh Raut Project`,
    description: project.description,
    keywords: [project.category, ...techStack, 'Full Stack AI Developer', 'Ganesh Raut Portfolio', 'Next.js Project'],
    openGraph: {
      title: `${project.title} | Ganesh Raut Portfolio`,
      description: project.description,
      type: 'website',
      images: [{ url: project.image, width: 1200, height: 630, alt: project.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} | Ganesh Raut Portfolio`,
      description: project.description,
      images: [project.image],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { id } = await params;
  const project = await db.project.findUnique({ where: { id } });

  if (!project) {
    notFound();
  }

  const techStack = safeJsonParse<string[]>(project.techStack, []);
  const features = safeJsonParse<string[]>(project.features, []);
  const images = safeJsonParse<string[]>(project.images, []);
  const allImages = images.length > 0 ? images : [project.image];

  const readmeContent = project.readme || `# ${project.title}

${project.description}

## Features

${features.map((f) => `- ${f}`).join('\n')}

## Tech Stack

${techStack.map((t) => `- **${t}**`).join('\n')}

## Getting Started

\`\`\`bash
git clone ${project.githubUrl || 'https://github.com/ganesha-raut'}
npm install
npm run dev
\`\`\`

## License

MIT © Ganesh Raut`;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-violet-500/30 selection:text-white">
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-border transition-all duration-300">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-violet-600 shadow-md group-hover:shadow-violet-500/40 transition-shadow">
              <img src="/favicon.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <span className="text-lg font-bold gradient-text tracking-tight">Ganesh Raut</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/#projects">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                All Projects
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="container mx-auto max-w-5xl px-4 pt-28 pb-16">
        {/* Back navigation */}
        <div className="mb-6">
          <Link href="/#projects" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group">
            <ArrowLeft className="size-4 mr-2 transition-transform group-hover:-translate-x-1" />
            Back to Projects
          </Link>
        </div>

        {/* Gallery, Info and Screenshots Showcase */}
        <div className="mb-10">
          <ProjectInteractiveDetails project={project} allImages={allImages} />
        </div>

        {/* Main Details and README grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left / Main side: README content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Gradient Title Banner */}
            <div className="glass-card rounded-2xl p-6 border border-violet-500/15 bg-gradient-to-r from-violet-950/20 via-background to-cyan-950/10 overflow-hidden relative">
              {/* Ambient glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-violet-600/5 via-transparent to-cyan-500/5 pointer-events-none" />
              <div className="relative">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <Badge variant="secondary" className="bg-violet-500/10 text-violet-300 border border-violet-500/20">
                    {project.category}
                  </Badge>
                  {project.featured && (
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 shadow-lg shadow-amber-500/20 text-xs">
                      ⭐ Featured
                    </Badge>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight gradient-text mb-3">
                  {project.title}
                </h1>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{project.description}</p>
                <div className="flex gap-3">
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="gap-2 hover:border-violet-500/50 hover:text-violet-400">
                        <Github className="size-4" />
                        GitHub
                      </Button>
                    </a>
                  )}
                  {project.liveUrl && (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" className="gap-2 bg-gradient-to-r from-violet-600 to-cyan-500 text-white border-0 hover:shadow-lg hover:shadow-violet-500/25">
                        <ExternalLink className="size-4" />
                        Live Demo
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* README Card */}
            <div className="glass-card rounded-xl border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-6 py-3.5 border-b border-border bg-muted/20">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-rose-500/70" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/70" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                </div>
                <span className="text-sm font-semibold ml-2 text-muted-foreground">README.md</span>
              </div>
              <div className="p-6 md:p-8 text-foreground readme-preview">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => <h2 className="text-2xl font-bold text-foreground border-b border-border/30 pb-2 mb-4 mt-6 first:mt-0">{children}</h2>,
                    h2: ({ children }) => <h3 className="text-xl font-semibold text-foreground border-b border-border/30 pb-2 mb-3 mt-8">{children}</h3>,
                    h3: ({ children }) => <h4 className="text-lg font-semibold text-foreground mb-2 mt-6">{children}</h4>,
                    p: ({ children }) => <p className="text-muted-foreground leading-7 mb-4 text-sm">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1 text-muted-foreground text-sm">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1 text-muted-foreground text-sm">{children}</ol>,
                    li: ({ children }) => <li className="leading-7">{children}</li>,
                    blockquote: ({ children }) => <blockquote className="border-l-4 border-violet-500/40 pl-4 py-1 my-4 text-muted-foreground italic bg-violet-500/5 rounded-r-md">{children}</blockquote>,
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-violet-400 hover:text-violet-300 underline underline-offset-2 transition-colors">{children}</a>,
                    /* ── Fixed Table Rendering ── */
                    table: ({ children }) => (
                      <div className="overflow-x-auto mb-6 rounded-xl border border-border/70 shadow-sm">
                        <table className="w-full border-collapse text-sm">{children}</table>
                      </div>
                    ),
                    thead: ({ children }) => <thead className="bg-violet-950/20 border-b border-border">{children}</thead>,
                    tbody: ({ children }) => <tbody className="divide-y divide-border/40">{children}</tbody>,
                    tr: ({ children }) => <tr className="hover:bg-muted/20 transition-colors">{children}</tr>,
                    th: ({ children }) => <th className="px-4 py-3 text-left text-xs font-bold text-violet-300 uppercase tracking-wider">{children}</th>,
                    td: ({ children }) => <td className="px-4 py-3 text-xs text-muted-foreground">{children}</td>,
                    hr: () => <hr className="border-border/50 my-6" />,
                    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                    em: ({ children }) => <em className="italic text-muted-foreground/80">{children}</em>,
                    code({ className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      if (!match) {
                        return (
                          <code className="bg-violet-950/20 text-violet-300 border border-violet-500/10 px-1.5 py-0.5 rounded font-mono text-xs" {...props}>
                            {children}
                          </code>
                        );
                      }
                      return (
                        <div className="my-4">
                          <div className="flex items-center px-4 py-2 bg-slate-900/80 rounded-t-lg border-b border-white/5">
                            <span className="text-xs text-white/40 font-mono">{match[1]}</span>
                          </div>
                          <pre className="bg-[#1e1e2e] rounded-b-lg px-5 py-4 overflow-x-auto">
                            <code className="text-xs font-mono text-slate-300 leading-6" {...props}>
                              {children}
                            </code>
                          </pre>
                        </div>
                      );
                    }
                  }}
                >
                  {readmeContent}
                </ReactMarkdown>
              </div>
            </div>
          </div>

          {/* Right side: features, stack & specs */}
          <div className="space-y-6">
            {/* Tech Stack card */}
            <div className="glass-card rounded-xl p-6 border border-border bg-gradient-to-b from-violet-950/10 to-transparent">
              <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400" />
                Technologies Used
              </h3>
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech) => (
                  <span key={tech} className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-violet-500/10 text-violet-300 border border-violet-500/20 hover:bg-violet-500/20 transition-colors">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Features checklist card */}
            {features.length > 0 && (
              <div className="glass-card rounded-xl p-6 border border-border">
                <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
                  Key Features
                </h3>
                <div className="flex flex-col gap-3">
                  {features.map((feature, idx) => (
                    <div key={idx} className="flex gap-2.5 items-start group">
                      <CheckCircle className="size-4 text-emerald-500 shrink-0 mt-0.5 group-hover:text-emerald-400 transition-colors" />
                      <span className="text-xs text-muted-foreground leading-relaxed group-hover:text-foreground/70 transition-colors">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Project Stats */}
            <div className="glass-card rounded-xl p-6 border border-border">
              <h3 className="text-base font-semibold text-foreground mb-4 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-cyan-400" />
                Project Stats
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 rounded-lg bg-muted/20 border border-border/50">
                  <div className="text-xl font-bold gradient-text">{project.views}</div>
                  <div className="text-xs text-muted-foreground mt-1">Views</div>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/20 border border-border/50">
                  <div className="text-xl font-bold text-rose-400">{project.likes} ♥</div>
                  <div className="text-xs text-muted-foreground mt-1">Likes</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* footer */}
      <footer className="border-t border-border/50 py-8 bg-muted/5">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Ganesh Raut. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
