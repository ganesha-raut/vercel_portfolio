import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';

interface PageProps {
  params: Promise<{ id: string }>;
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
