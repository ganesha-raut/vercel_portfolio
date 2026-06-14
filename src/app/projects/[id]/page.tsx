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

  // Ensure absolute URL for images if it's a relative path
  let imageUrl = project.image;
  if (imageUrl && imageUrl.startsWith('/')) {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://ganeshraut.vercel.app';
    imageUrl = `${baseUrl}${imageUrl}`;
  }

  return {
    title: `${project.title} | Ganesh Raut Project`,
    description: project.description,
    openGraph: {
      title: `${project.title} | Ganesh Raut`,
      description: project.description,
      type: 'website',
      images: imageUrl ? [{ url: imageUrl, alt: project.title }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${project.title} | Ganesh Raut`,
      description: project.description,
      images: imageUrl ? [imageUrl] : [],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { id } = await params;
  redirect(`/#project/${id}`);
}
