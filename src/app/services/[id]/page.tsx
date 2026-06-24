import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ServiceRedirectPage({ params }: PageProps) {
  const { id } = await params;
  const service = await db.service.findUnique({ where: { id } });

  if (!service) {
    notFound();
  }

  // Redirect to the new slug-based service route
  redirect(`/service/${service.slug}`);
}
