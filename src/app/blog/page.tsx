import { Metadata } from 'next';
import { db } from '@/lib/db';
import Link from 'next/link';

// ISR: revalidate every 30 minutes instead of force-dynamic.
// This means: first visit fetches from DB, then serves cached HTML for 30 min.
// This makes the blog listing page FAST (served from edge cache, no DB wait).
// When you publish a new post via admin → trigger revalidate via /api/admin/revalidate.
export const revalidate = 1800;

async function getPublishedBlogs() {
  try {
    return await db.document.findMany({
      where: {
        type: 'blog',
        status: 'published',
      },
      orderBy: {
        publishedAt: 'desc',
      },
    });
  } catch (err) {
    console.error('Failed to fetch blogs:', err);
    return [];
  }
}

// Dynamic metadata — reads actual blog count/categories from DB
export async function generateMetadata(): Promise<Metadata> {
  const blogs = await getPublishedBlogs();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/blog`;
  const categories = Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)));

  const categoryText =
    categories.length > 0
      ? `Topics: ${categories.slice(0, 4).join(', ')}.`
      : 'Articles on AI, web development, and tech.';

  return {
    title: 'Blog — Tech Insights & Articles',
    description: `${blogs.length > 0 ? `${blogs.length} articles` : 'Articles'} on Full Stack development, Generative AI, systems design, and coding tutorials by Ganesh Raut. ${categoryText}`,
    keywords: [
      'Ganesh Raut Blog',
      'Tech Articles',
      'AI Blog',
      'Full Stack Development Blog',
      'Next.js Tutorial',
      'React Tutorial',
      'Generative AI',
      'Machine Learning Blog',
      'Web Development Insights',
      'Python AI',
    ],
    alternates: {
      canonical,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: 'Blog — Tech Insights & Articles | Ganesh Raut',
      description: `Deep-dives into Generative AI, system design, coding tutorials, and full-stack development by Ganesh Raut.`,
      type: 'website',
      url: canonical,
      siteName: 'Ganesh Raut Portfolio',
      images: [
        {
          url: `${baseUrl}/ganesharautlogo.png`,
          width: 1200,
          height: 630,
          alt: 'Ganesh Raut — Tech Blog',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Blog — Tech Insights & Articles | Ganesh Raut',
      description: 'Deep-dives into Generative AI, system design, coding tutorials, and full-stack development.',
      creator: '@ganeshraut',
      images: [`${baseUrl}/ganesharautlogo.png`],
    },
  };
}

export default async function BlogListingPage() {
  const blogs = await getPublishedBlogs();
  const categories = Array.from(new Set(blogs.map((b) => b.category).filter(Boolean)));
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  // BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog` },
    ],
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
      {/* BreadcrumbList Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">
          Tech Insights &amp; Articles
        </h1>
        <p className="text-sm text-slate-400 mt-4 leading-relaxed">
          Explore deep-dives into Generative AI, system designs, coding tutorials, and full-stack development.
        </p>
      </div>

      {/* Categories Grid Filter Bar (Static Visual Filter) */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white border border-white/5 cursor-pointer">
            All posts
          </span>
          {categories.map((cat: any) => (
            <span key={cat} className="px-3 py-1 rounded-full text-xs font-medium bg-white/3 text-slate-400 border border-white/5 hover:text-white hover:bg-white/5 cursor-pointer transition-all">
              {cat}
            </span>
          ))}
        </div>
      )}

      {/* Blogs Grid */}
      {blogs.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/10 border border-white/5 rounded-3xl p-10 max-w-xl mx-auto">
          <p className="text-sm text-slate-400">No blog posts published yet. Stay tuned!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog) => {
            const date = blog.publishedAt
              ? new Date(blog.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
              : '';

            return (
              <Link
                key={blog.id}
                href={`/blog/${blog.slug}`}
                className="group bg-slate-900/20 border border-white/10 rounded-2xl overflow-hidden hover:bg-slate-900/40 hover:border-white/20 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Cover Image */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                    {blog.coverImage ? (
                      <img
                        src={blog.coverImage}
                        alt={`Cover image for ${blog.title}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-violet-900/50 to-cyan-900/50 flex items-center justify-center p-4">
                        <span className="text-2xl font-black text-white/10 group-hover:scale-105 transition-all duration-500">
                          {blog.title.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider bg-violet-600/80 backdrop-blur-sm border border-violet-500/20 text-white">
                        {blog.category || 'Tech'}
                      </span>
                    </div>
                  </div>

                  {/* Content Card Info */}
                  <div className="p-5 space-y-3">
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      {date} • By {blog.author}
                    </div>

                    <h2 className="text-base font-bold text-white leading-snug group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {blog.title}
                    </h2>

                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {blog.excerpt || 'Read this article to learn more...'}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs text-violet-400 font-bold group-hover:text-cyan-400 transition-all">
                  <span>Read Full Article →</span>
                  {blog.featured && (
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px]">
                      Featured
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
