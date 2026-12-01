import { Metadata } from 'next';
import { db } from '@/lib/db';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { cache } from 'react';

// ✅ ISR: Privacy Policy rarely changes — cache for 24 hours.
// Removes DB hit on every request. Page now loads instantly from cache.
export const revalidate = 86400;

const getPrivacyDoc = cache(async () => {
  try {
    return await db.document.findUnique({
      where: { key: 'privacy-policy' },
    });
  } catch (err) {
    console.error('Failed to fetch privacy policy:', err);
    return null;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getPrivacyDoc();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  const title = doc?.seoTitle || doc?.title || 'Privacy Policy | Ganesh Raut Portfolio';
  const description =
    doc?.seoDescription ||
    doc?.excerpt ||
    'Privacy Policy for ganesharaut.in — how we collect, use, and protect your data.';
  const ogImage = doc?.seoOgImage || `${baseUrl}/ganesharautlogo.png`;

  return {
    title,
    description,
    keywords:
      doc?.seoKeywords || 'Privacy Policy, Legal, Ganesh Raut Portfolio, Data Protection',
    alternates: {
      canonical: doc?.seoCanonical || `${baseUrl}/privacy`,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/privacy`,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

function AdvertisingDisclosure() {
  return (
    <>
      <h2 className="text-2xl font-bold text-white mt-8 mb-4">Google AdSense and Advertising Cookies</h2>
      <p className="text-slate-300">
        This website may display ads served by Google AdSense. Google and its advertising partners may use cookies
        or similar technologies to serve, personalize, and measure ads based on your visits to this and other
        websites. You can manage personalized advertising in{' '}
        <a href="https://adssettings.google.com/" className="text-violet-400 hover:underline">
          Google Ads Settings
        </a>{' '}
        and manage cookies through your browser settings.
      </p>
    </>
  );
}

export default async function PrivacyPage() {
  const doc = await getPrivacyDoc();
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';

  // BreadcrumbList JSON-LD
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
      { '@type': 'ListItem', position: 2, name: 'Privacy Policy', item: `${baseUrl}/privacy` },
    ],
  };

  // ✅ Static fallback: if no privacy policy doc in DB yet, show default content
  // This ensures the page is NEVER a 404 — Google can always index it
  if (!doc || doc.status !== 'published') {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground mt-4">
            Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="bg-slate-900/30 rounded-3xl border border-white/10 p-6 sm:p-12 backdrop-blur-md prose prose-invert max-w-none">
          <h2 className="text-2xl font-bold text-white mt-0 mb-4">Introduction</h2>
          <p className="text-slate-300">
            Welcome to ganesharaut.in. This Privacy Policy explains how Ganesh Raut (&quot;I&quot;, &quot;me&quot;, or &quot;my&quot;) collects, uses, and protects information when you visit this website.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Information Collection</h2>
          <p className="text-slate-300">
            This website may collect basic usage analytics (page views, referrers) to understand traffic patterns. No personally identifiable information is collected without your explicit consent.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Contact Form</h2>
          <p className="text-slate-300">
            If you submit the contact form, your name and email address are used solely to respond to your inquiry and are never shared with third parties.
          </p>
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Cookies</h2>
          <p className="text-slate-300">
            This website may use essential cookies, such as those that remember theme preferences. Advertising
            cookies and similar technologies may also be used as described below.
          </p>
          <AdvertisingDisclosure />
          <h2 className="text-2xl font-bold text-white mt-8 mb-4">Contact</h2>
          <p className="text-slate-300">
            For privacy-related questions, contact me via the{' '}
            <a href="/contact" className="text-violet-400 hover:underline">Contact page</a>.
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
              return <img src={src} alt={alt || 'Privacy policy image'} loading="lazy" {...rest} />;
            },
          }}
        >
          {doc.content}
        </ReactMarkdown>
        <AdvertisingDisclosure />
      </div>
    </main>
  );
}
