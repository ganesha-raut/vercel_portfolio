import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await db.project.findUnique({ where: { id } });

  if (!project) {
    return {
      title: 'Project Not Found | Ganesh Raut Portfolio',
      description: 'The requested Ganesh Raut portfolio project was not found.',
    };
  }

  return {
    title: `${project.title} | Ganesh Raut Project`,
    description: project.description,
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { id } = await params;
  redirect(`/#project/${id}`);
}
