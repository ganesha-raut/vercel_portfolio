import { notFound, redirect } from 'next/navigation';
import { db } from '@/lib/db';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectRedirectPage({ params }: PageProps) {
  const { id } = await params;
  const project = await db.project.findUnique({ where: { id } });

  if (!project) {
    notFound();
  }

  // Redirect to the new slug-based project route
  redirect(`/project/${project.slug}`);
}
