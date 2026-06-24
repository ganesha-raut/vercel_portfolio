'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import ProjectDetail from '@/components/portfolio/ProjectDetail';

export default function ProjectDetailClientWrapper({ project }: { project: any }) {
  const router = useRouter();

  const handleBack = () => {
    router.push('/#projects');
  };

  return (
    <ProjectDetail project={project} onBack={handleBack} />
  );
}
