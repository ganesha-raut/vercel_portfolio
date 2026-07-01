import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import Link from 'next/link';
import { cache } from 'react';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

const getBlogDoc = cache(async (slug: string) => {
  try {
    return await db.document.findFirst({
      where: {
        slug,
        type: 'blog',
        status: 'published'
      }
    });
  } catch (err) {
    console.error('Failed to fetch blog post:', err);
    return null;
  }
});

// Generate Dynamic metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getBlogDoc(slug);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  if (!doc) {
    return {
      title: 'Blog Post Not Found',
      description: 'The requested blog post could not be found.'
    };
  }

  return {
    title: doc.seoTitle || `${doc.title} | Ganesh Raut Blog`,
    description: doc.seoDescription || doc.excerpt || 'Read this article on Ganesh Raut Portfolio.',
    keywords: doc.seoKeywords || `${doc.title}, Tech Blog, Ganesh Raut`,
    alternates: {
      canonical: doc.seoCanonical || `${baseUrl}/blog/${slug}`
    },
    openGraph: {
      title: doc.seoTitle || doc.title,
      description: doc.seoDescription || doc.excerpt || 'Read this article.',
      url: `${baseUrl}/blog/${slug}`,
      type: 'article',
      publishedTime: doc.publishedAt?.toISOString(),
      authors: [doc.author],
      images: [{ url: doc.coverImage || '/favicon.png' }],
    }
  };
}

// Helper to slugify headers
function slugifyHeader(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

// Helper to generate Table of Contents list
function parseTOC(content: string) {
  const lines = content.split('\n');
  const headings: Array<{ text: string; id: string; level: number }> = [];

  lines.forEach(line => {
    const match = line.match(/^(##|###)\s+(.+)$/);
    if (match) {
      const level = match[1].length; // 2 for h2, 3 for h3
      const text = match[2].trim();
      const id = slugifyHeader(text);
      headings.push({ text, id, level });
    }
  });

  return headings;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const doc = await getBlogDoc(slug);

  if (!doc) {
    notFound();
  }

  // Calculate Read Time
  const words = doc.content.split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(words / 200));

  // Generate Table of Contents
  const toc = parseTOC(doc.content);

  // Generate Article Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    'headline': doc.title,
    'description': doc.excerpt,
    'image': doc.coverImage || 'https://ganesharaut.in/favicon.png',
    'datePublished': doc.publishedAt?.toISOString(),
    'dateModified': doc.updatedAt.toISOString(),
    'author': {
      '@type': 'Person',
      'name': doc.author,
      'url': 'https://ganesharaut.in'
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'Ganesh Raut',
      'logo': {
        '@type': 'ImageObject',
        'url': 'https://ganesharaut.in/favicon.png'
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Back button */}
      <Link href="/blog" className="text-slate-400 hover:text-white text-xs font-semibold flex items-center gap-1.5 mb-8 transition-colors">
        ← Back to Articles List
      </Link>

      {/* Article Banner Header */}
      <div className="space-y-4 mb-8">
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase tracking-wider">
          {doc.category || 'Tech'}
        </span>
        
        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
          {doc.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
          <span>By <strong>{doc.author}</strong></span>
          <span>•</span>
          <span>{doc.publishedAt ? new Date(doc.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}</span>
          <span>•</span>
          <span className="text-cyan-400 font-semibold">{readTime} min read</span>
        </div>
      </div>

      {/* Cover image banner */}
      {doc.coverImage && (
        <div className="w-full aspect-[21/9] rounded-3xl overflow-hidden border border-white/10 mb-12">
          <img
            src={doc.coverImage}
            alt={doc.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Double Column: Sidebar TOC & Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sticky Table of Contents (Hidden on mobile) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-28 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-white/5 pb-2">
            Table of Contents
          </h4>
          {toc.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No headings found.</p>
          ) : (
            <nav className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {toc.map(heading => (
                <a
                  key={heading.id}
                  href={`#${heading.id}`}
                  className={`block text-xs leading-relaxed transition-all hover:text-white ${
                    heading.level === 3 ? 'pl-3 text-slate-500' : 'text-slate-400 font-medium'
                  }`}
                >
                  {heading.text}
                </a>
              ))}
            </nav>
          )}
        </aside>

        {/* Markdown Article body */}
        <article className="lg:col-span-9 bg-slate-900/30 rounded-3xl border border-white/10 p-6 sm:p-12 backdrop-blur-md prose prose-invert max-w-none select-text prose-headings:text-white prose-a:text-violet-400 prose-code:text-emerald-400 leading-relaxed font-sans">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{
              h1: ({ children }) => <h1 className="text-3xl font-extrabold text-white mt-0 mb-6 border-b border-white/5 pb-2 leading-tight">{children}</h1>,
              h2: ({ children }) => {
                const text = children?.toString() || '';
                const id = slugifyHeader(text);
                return <h2 id={id} className="text-2xl font-bold text-white mt-10 mb-4 border-b border-white/5 pb-2 scroll-mt-24">{children}</h2>;
              },
              h3: ({ children }) => {
                const text = children?.toString() || '';
                const id = slugifyHeader(text);
                return <h3 id={id} className="text-xl font-bold text-slate-200 mt-6 mb-3 scroll-mt-24">{children}</h3>;
              },
              p: ({ children }) => <p className="text-base text-slate-300 leading-relaxed mb-6">{children}</p>,
              ul: ({ children }) => <ul className="list-disc pl-6 mb-6 space-y-2 text-slate-300">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-6 mb-6 space-y-2 text-slate-300">{children}</ol>,
              li: ({ children }) => <li className="pl-1">{children}</li>,
              blockquote: ({ children }) => <blockquote className="border-l-4 border-violet-500 pl-4 py-2 italic bg-white/2 my-6 rounded-r-lg">{children}</blockquote>,
              hr: () => <hr className="border-white/10 my-10" />,
              img: ({ node, src, ...rest }) => {
                if (!src || src === "") return null;
                return <img src={src} {...rest} />;
              },
            }}
          >
            {doc.content}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
}
