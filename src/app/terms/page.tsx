import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { cache } from 'react';

export const dynamic = 'force-dynamic';

const getTermsDoc = cache(async () => {
  try {
    return await db.document.findUnique({
      where: { key: 'terms-conditions' }
    });
  } catch (err) {
    console.error('Failed to fetch terms conditions:', err);
    return null;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getTermsDoc();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  
  if (!doc) {
    return {
      title: 'Terms & Conditions',
      description: 'Terms and Conditions agreement details.'
    };
  }

  return {
    title: doc.seoTitle || doc.title,
    description: doc.seoDescription || doc.excerpt || 'Terms and Conditions agreement details.',
    keywords: doc.seoKeywords || 'Terms and Conditions, Legal, Ganesh Raut Portfolio',
    alternates: {
      canonical: doc.seoCanonical || `${baseUrl}/terms`
    },
    openGraph: {
      title: doc.seoTitle || doc.title,
      description: doc.seoDescription || doc.excerpt || 'Terms and Conditions agreement details.',
      url: `${baseUrl}/terms`,
      images: [{ url: doc.seoOgImage || '/favicon.png' }],
    }
  };
}

export default async function TermsPage() {
  const doc = await getTermsDoc();

  if (!doc || doc.status !== 'published') {
    notFound();
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight bg-clip-text bg-gradient-to-r from-violet-450 to-cyan-400">
          {doc.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-4">
          Version {doc.version} • Last updated on {new Date(doc.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      {/* Glassmorphism content container */}
      <div className="bg-slate-900/30 rounded-3xl border border-white/10 p-6 sm:p-12 backdrop-blur-md prose prose-invert max-w-none select-text prose-headings:text-white prose-a:text-violet-400 prose-code:text-emerald-400 leading-relaxed font-sans">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            h1: ({ children }) => <h1 className="text-3xl font-extrabold text-white mt-0 mb-6 border-b border-white/5 pb-2 leading-tight">{children}</h1>,
            h2: ({ children }) => <h2 className="text-2xl font-bold text-white mt-10 mb-4">{children}</h2>,
            h3: ({ children }) => <h3 className="text-xl font-bold text-slate-200 mt-6 mb-3">{children}</h3>,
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
      </div>
    </main>
  );
}
