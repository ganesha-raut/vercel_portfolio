import { permanentRedirect } from 'next/navigation';

// Redirect old /service/[slug] → /services/[slug] permanently (308 code for GSC SEO link-juice)
// This ensures backward compatibility with any existing links/bookmarks.
export default async function LegacyServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  permanentRedirect(`/services/${slug}`);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    robots: { index: false, follow: true },
    alternates: { canonical: `/services/${slug}` },
  };
}
