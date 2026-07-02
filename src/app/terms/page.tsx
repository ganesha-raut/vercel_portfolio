import { Metadata } from 'next';
import { db } from '@/lib/db';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { cache } from 'react';

// ✅ ISR: Terms rarely change — cache for 24 hours for fast loads
export const revalidate = 86400;

const getTermsDoc = cache(async () => {
  try {
    return await db.document.findUnique({
      where: { key: 'terms-conditions' },
    });
  } catch (err) {
    console.error('Failed to fetch terms conditions:', err);
    return null;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getTermsDoc();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  return {
    title: doc?.seoTitle || doc?.title || 'Terms & Conditions | Ganesh Raut Portfolio',
    description:
      doc?.seoDescription ||
      doc?.excerpt ||
      'Terms and Conditions for using ganesharaut.in — rules, restrictions, and usage guidelines.',
    keywords:
      doc?.seoKeywords || 'Terms and Conditions, Legal, Ganesh Raut Portfolio, Usage Policy',
    alternates: {
      canonical: doc?.seoCanonical || `${baseUrl}/terms`,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: doc?.seoTitle || doc?.title || 'Terms & Conditions | Ganesh Raut Portfolio',
      description:
        doc?.seoDescription ||
        doc?.excerpt ||
        'Terms and Conditions for using ganesharaut.in.',
      url: `${baseUrl}/terms`,
      images: [{ url: doc?.seoOgImage || `${baseUrl}/ganesharautlogo.png` }],
    },
  };
}

export default async function TermsPage() {
  const doc = await getTermsDoc();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  // BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Terms & Conditions', item: `${baseUrl}/terms` },
    ],
  };

  // ✅ Static fallback: page never returns 404 — always indexable by Google
  if (!doc || doc.status !== 'published') {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-muted-foreground mt-4">
            Last updated:{' '}
            {new Date().toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="bg-slate-900/30 rounded-3xl border border-white/10 p-6 sm:p-12 backdrop-blur-md prose prose-invert max-w-none">
          <h2 className="text-2xl font-bold text-white mt-0 mb-4">Acceptance of Terms</h2>
          <p className="text-slate-300">
            By accessing ganesharaut.in, you agree to these Terms &amp; Conditions. If you do not agree, please do not use this website.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Intellectual Property</h2>
          <p className="text-slate-300">
            All content on this website, including code, designs, articles, and images, is owned by Ganesh Raut unless otherwise stated. You may not reproduce or redistribute content without permission.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Use of Services</h2>
          <p className="text-slate-300">
            This site is a personal portfolio and may contain links to third-party services. I am not responsible for the content or practices of external websites.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Disclaimer</h2>
          <p className="text-slate-300">
            This website is provided &quot;as is&quot; without warranties of any kind. Information provided is for general purposes only and does not constitute professional legal, financial, or technical advice.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Contact</h2>
          <p className="text-slate-300">
            For questions about these terms, contact me via the{' '}
            <a href="/contact" className="text-violet-400 hover:underline">
              Contact page
            </a>
            .
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">
          {doc.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-4">
          Version {doc.version} • Last updated on{' '}
          {new Date(doc.updatedAt).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </p>
      </div>

      {/* Glassmorphism content container */}
      <div className="bg-slate-900/30 rounded-3xl border border-white/10 p-6 sm:p-12 backdrop-blur-md prose prose-invert max-w-none select-text prose-headings:text-white prose-a:text-violet-400 prose-code:text-emerald-400 leading-relaxed font-sans">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            h1: ({ children }) => (
              <h2 className="text-3xl font-extrabold text-white mt-0 mb-6 border-b border-white/5 pb-2 leading-tight">
                {children}
              </h2>
            ),
            h2: ({ children }) => (
              <h2 className="text-2xl font-bold text-white mt-10 mb-4">{children}</h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-xl font-bold text-slate-200 mt-6 mb-3">{children}</h3>
            ),
            p: ({ children }) => (
              <p className="text-base text-slate-300 leading-relaxed mb-6">{children}</p>
            ),
            ul: ({ children }) => (
              <ul className="list-disc pl-6 mb-6 space-y-2 text-slate-300">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal pl-6 mb-6 space-y-2 text-slate-300">{children}</ol>
            ),
            li: ({ children }) => <li className="pl-1">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-violet-500 pl-4 py-2 italic bg-white/2 my-6 rounded-r-lg">
                {children}
              </blockquote>
            ),
            hr: () => <hr className="border-white/10 my-10" />,
            img: ({ node, src, alt, ...rest }) => {
              if (!src || src === '') return null;
              return <img src={src} alt={alt || 'Terms page image'} loading="lazy" {...rest} />;
            },
          }}
        >
          {doc.content}
        </ReactMarkdown>
      </div>
    </main>
  );
}
