import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import Link from 'next/link';
import { cache } from 'react';

// ✅ ISR: Blog posts are cached for 1 hour after first visit.
// Result: dramatically faster page loads (served from edge cache, no DB wait).
// After publishing/editing a post in admin → call /api/admin/revalidate to clear cache.
// Previously: force-dynamic caused DB hit on every single request = slow!
export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

const getBlogDoc = cache(async (slug: string) => {
  try {
    return await db.document.findFirst({
      where: {
        slug,
        type: 'blog',
        status: 'published',
      },
    });
  } catch (err) {
    console.error('Failed to fetch blog post:', err);
    return null;
  }
});

export async function generateStaticParams() {
  try {
    const items = await db.document.findMany({
      where: { type: 'blog', status: 'published' },
      select: { slug: true }
    });
    return items.map((item) => ({ slug: item.slug }));
  } catch (error) {
    console.error('Failed to generate static params for blogs:', error);
    return [];
  }
}

// Generate Dynamic metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getBlogDoc(slug);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  if (!doc) {
    return {
      title: 'Blog Post Not Found | Ganesh Raut Portfolio',
      description: 'The requested blog post could not be found.',
      keywords: ['Blog Post Not Found', 'Ganesh Raut'],
      alternates: { canonical: `${baseUrl}/blog` },
      robots: { index: false, follow: false },
      openGraph: {
        title: 'Blog Post Not Found',
        description: 'The requested blog post could not be found.',
        url: `${baseUrl}/blog`,
        images: [{ url: `${baseUrl}/ganesharautlogo.png` }],
      },
      twitter: {
        card: 'summary',
        title: 'Blog Post Not Found',
        description: 'The requested blog post could not be found.',
        images: [`${baseUrl}/ganesharautlogo.png`],
      },
    };
  }

  const ogImage = (doc.coverImage && !doc.coverImage.startsWith('data:')) ? doc.coverImage : `${baseUrl}/ganesharautlogo.png`;

  return {
    title: doc.seoTitle || `${doc.title} | Ganesh Raut Blog`,
    description: doc.seoDescription || doc.excerpt || 'Read this article on Ganesh Raut Portfolio.',
    keywords: doc.seoKeywords
      ? doc.seoKeywords
      : `${doc.title}, ${doc.category || 'Tech'}, Ganesh Raut Blog, AI Development`,
    alternates: {
      canonical: doc.seoCanonical || `${baseUrl}/blog/${slug}`,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: doc.seoTitle || doc.title,
      description: doc.seoDescription || doc.excerpt || 'Read this article.',
      url: `${baseUrl}/blog/${slug}`,
      type: 'article',
      publishedTime: doc.publishedAt?.toISOString(),
      modifiedTime: doc.updatedAt.toISOString(),
      authors: [doc.author],
      section: doc.category || 'Technology',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: doc.title,
        },
      ],
      siteName: 'Ganesh Raut Portfolio',
    },
    twitter: {
      card: 'summary_large_image',
      title: doc.seoTitle || doc.title,
      description: doc.seoDescription || doc.excerpt || 'Read this article.',
      creator: '@ganeshraut',
      images: [ogImage],
    },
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

  lines.forEach((line) => {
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

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  // Calculate Read Time
  const words = doc.content.split(/\s+/).length;
  const readTime = Math.max(1, Math.ceil(words / 200));

  // Generate Table of Contents
  const toc = parseTOC(doc.content);

  // Fetch up to 3 related articles (published blog documents, excluding current one)
  // Query for articles in the same category first, otherwise get latest posts.
  let relatedDocs: any[] = [];
  try {
    relatedDocs = await db.document.findMany({
      where: {
        type: 'blog',
        status: 'published',
        NOT: { id: doc.id },
        category: doc.category || undefined,
      },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    });

    if (relatedDocs.length < 3) {
      const extraDocs = await db.document.findMany({
        where: {
          type: 'blog',
          status: 'published',
          NOT: {
            id: {
              in: [doc.id, ...relatedDocs.map((r) => r.id)],
            },
          },
        },
        orderBy: { publishedAt: 'desc' },
        take: 3 - relatedDocs.length,
      });
      relatedDocs = [...relatedDocs, ...extraDocs];
    }
  } catch (err) {
    console.error('Failed to fetch related blog posts:', err);
  }

  // Article JSON-LD Schema (TechArticle + BreadcrumbList combined)
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: doc.title,
      description: doc.excerpt || doc.title,
      image: (doc.coverImage && !doc.coverImage.startsWith('data:')) ? doc.coverImage : `${baseUrl}/ganesharautlogo.png`,
      datePublished: doc.publishedAt?.toISOString(),
      dateModified: doc.updatedAt.toISOString(),
      wordCount: words,
      timeRequired: `PT${readTime}M`,
      articleSection: doc.category || 'Technology',
      url: `${baseUrl}/blog/${slug}`,
      author: {
        '@type': 'Person',
        name: doc.author,
        url: baseUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Ganesh Raut',
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/ganesharautlogo.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${baseUrl}/blog/${slug}`,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog` },
        { '@type': 'ListItem', position: 3, name: doc.title, item: `${baseUrl}/blog/${slug}` },
      ],
    },
  ];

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
            alt={`Cover image for ${doc.title}`}
            className="w-full h-full object-cover"
            loading="eager"
            decoding="async"
            fetchPriority="high"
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
            <nav aria-label="Table of Contents" className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {toc.map((heading) => (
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
              h1: ({ children }) => <h2 className="text-3xl font-extrabold text-white mt-0 mb-6 border-b border-white/5 pb-2 leading-tight">{children}</h2>,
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
              img: ({ node, src, alt, ...rest }) => {
                if (!src || src === '') return null;
                return (
                  <img
                    src={src}
                    alt={alt || 'Blog article image'}
                    loading="lazy"
                    decoding="async"
                    className="rounded-xl w-full"
                    {...rest}
                  />
                );
              },
            }}
          >
            {doc.content}
          </ReactMarkdown>
        </article>
      </div>

      {/* Related Articles Section */}
      {relatedDocs.length > 0 && (
        <section className="mt-20 pt-16 border-t border-white/10">
          <h3 className="text-2xl font-bold text-white mb-8 bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400 w-fit">
            Related Articles
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedDocs.map((post) => {
              const date = post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                : '';
              return (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group bg-slate-900/20 border border-white/5 rounded-2xl overflow-hidden hover:bg-slate-900/40 hover:border-white/10 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-violet-900/40 to-cyan-900/40 flex items-center justify-center p-4">
                          <span className="text-xl font-bold text-white/10 group-hover:scale-105 transition-all duration-500">
                            {post.title.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div className="absolute top-2.5 left-2.5">
                        <span className="px-2.5 py-0.5 rounded-md text-[9px] uppercase font-bold tracking-wider bg-violet-600/80 backdrop-blur-sm border border-violet-500/20 text-white">
                          {post.category || 'Tech'}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                        {date}
                      </div>
                      <h4 className="text-sm font-bold text-white leading-snug group-hover:text-cyan-400 transition-colors line-clamp-2">
                        {post.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {post.excerpt || 'Read this article to learn more...'}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-2 text-xs text-violet-400 font-bold group-hover:text-cyan-400 transition-all">
                    Read Article →
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
