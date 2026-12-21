import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db';
import ProjectDetailClientWrapper from '@/components/portfolio/ProjectDetailClientWrapper';
import { getPortfolioData } from '@/lib/portfolio-fetcher';
import { projects as FALLBACK_PROJECTS } from '@/lib/portfolio-data';

async function findProjectBySlug(slug: string) {
  if (process.env.DATABASE_URL) {
    try {
      const p = await (db.project as any).findUnique({ where: { slug } });
      if (p) return p;
    } catch {
      // fall through to fallback
    }
  }
  return FALLBACK_PROJECTS.find(
    (p) => ((p as any).slug || p.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')) === slug
  ) || null;
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

// ISR: project pages cached for 2 hours, rebuilt on admin update
export const revalidate = 7200;

export async function generateStaticParams() {
  if (!process.env.DATABASE_URL) {
    return FALLBACK_PROJECTS.map((item) => ({
      slug: (item as any).slug || item.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
    }));
  }
  try {
    const items = await (db.project as any).findMany({ select: { slug: true } });
    return (items as any[]).map((item) => ({ slug: item.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await findProjectBySlug(slug) as any;

  if (!project) {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
    return {
      title: 'Project Not Found | Ganesh Raut Portfolio',
      description: 'The requested project was not found.',
      keywords: ['Project Not Found', 'Ganesh Raut'],
      alternates: { canonical: `${baseUrl}/projects` },
      robots: { index: false, follow: false },
      openGraph: {
        title: 'Project Not Found',
        description: 'The requested project was not found.',
        url: `${baseUrl}/projects`,
        images: [{ url: `${baseUrl}/ganesharautlogo.png` }],
      },
      twitter: {
        card: 'summary',
        title: 'Project Not Found',
        description: 'The requested project was not found.',
        images: [`${baseUrl}/ganesharautlogo.png`],
      },
    };
  }

  const title = project.seoTitle || project.title;
  const description = project.seoDescription || project.description;
  const keywords = project.seoKeywords
    ? project.seoKeywords.split(',').map((k: string) => k.trim())
    : [project.title, 'Ganesh Raut Project', 'AI Portfolio', 'Full Stack AI Developer'];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const canonical = `${baseUrl}/project/${slug}`;
  const safeImage = (project.image && !project.image.startsWith('data:')) ? project.image : `${baseUrl}/ganesharautlogo.png`;

  return {
    title: `${title} | Ganesh Raut`,
    description,
    keywords,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${title} | Ganesh Raut Project`,
      description,
      type: 'website',
      url: canonical,
      images: [{ url: safeImage, alt: project.title }],
      siteName: 'Ganesh Raut Portfolio',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | Ganesh Raut Project`,
      description,
      creator: '@ganeshraut',
      images: [safeImage],
    },
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await findProjectBySlug(slug) as any;

  if (!project) {
    notFound();
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://ganesharaut.in';
  const initialData = await getPortfolioData();

  // Parse JSON fields to pass to the client component
  const parsedProject = {
    ...project,
    techStack: typeof project.techStack === 'string' ? JSON.parse(project.techStack) : project.techStack,
    features: typeof project.features === 'string' ? JSON.parse(project.features) : project.features,
    images: typeof project.images === 'string' ? JSON.parse(project.images) : project.images,
  };

  // Combined JSON-LD: CreativeWork + BreadcrumbList
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.title,
      description: project.description,
      image: (project.image && !project.image.startsWith('data:')) ? project.image : `${baseUrl}/ganesharautlogo.png`,
      url: `${baseUrl}/project/${slug}`,
      creator: {
        '@type': 'Person',
        name: 'Ganesh Raut',
        jobTitle: 'Full Stack AI Developer',
        url: baseUrl,
      },
      ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
      ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: baseUrl },
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${baseUrl}/projects` },
        { '@type': 'ListItem', position: 3, name: project.title, item: `${baseUrl}/project/${slug}` },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProjectDetailClientWrapper project={parsedProject} />
    </div>
  );
}


