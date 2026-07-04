import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { Metadata } from 'next';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: { index: false, follow: true },
  };
}

export default async function CertificateRedirectPage({ params }: PageProps) {
  const { id } = await params;
  const cert = await db.certificate.findUnique({ where: { id } });

  if (!cert) {
    notFound();
  }

  // Redirect to the new slug-based certificate route
  redirect(`/certificate/${cert.slug}`);
}
