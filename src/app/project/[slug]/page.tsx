import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ProjectDetailClientWrapper from '@/components/portfolio/ProjectDetailClientWrapper';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { PortfolioProvider } from '@/components/portfolio/PortfolioDataProvider';
import AIChatbot from '@/components/portfolio/AIChatbot';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const items = await (db.project as any).findMany({ select: { slug: true } });
    return (items as any[]).map((item) => ({ slug: item.slug }));
  } catch (error) {
    console.error('Failed to generate static params for projects:', error);
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await (db.project as any).findUnique({ where: { slug } }) as any;

  if (!project) {
    return {
      title: 'Project Not Found | Ganesh Raut Portfolio',
      description: 'The requested project was not found.',
    };
  }

  const title = project.seoTitle || `${project.title} | Ganesh Raut Project`;
  const description = project.seoDescription || project.description;
  const keywords = project.seoKeywords 
    ? project.seoKeywords.split(',').map((k) => k.trim())
    : [project.title, 'Ganesh Raut Project', 'AI Portfolio', 'Full Stack AI Developer'];

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      type: 'website',
      images: [{ url: project.image || '/favicon.png', alt: project.title }],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await (db.project as any).findUnique({ where: { slug } }) as any;

  if (!project) {
    notFound();
  }

  const initialData = await getPortfolioData();

  // Parse JSON fields to pass to the client component
  const parsedProject = {
    ...project,
    techStack: typeof project.techStack === 'string' ? JSON.parse(project.techStack) : project.techStack,
    features: typeof project.features === 'string' ? JSON.parse(project.features) : project.features,
    images: typeof project.images === 'string' ? JSON.parse(project.images) : project.images,
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    'name': project.title,
    'description': project.description,
    'image': project.image,
    'creator': {
      '@type': 'Person',
      'name': 'Ganesh Raut',
      'jobTitle': 'Full Stack AI Developer',
      'url': 'https://ganeshraut.vercel.app'
    }
  };

  return (
    <PortfolioProvider initialData={initialData}>
      <div className="min-h-screen bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ProjectDetailClientWrapper project={parsedProject} />
        <AIChatbot />
      </div>
    </PortfolioProvider>
  );
}


