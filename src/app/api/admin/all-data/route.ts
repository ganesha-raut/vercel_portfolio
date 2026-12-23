import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    if (!await getAuthenticatedAdmin(request)) return unauthorizedResponse();
    const [
      projects,
      skills,
      certificates,
      services,
      testimonials,
      timeline,
      socialLinks,
      contactMessages,
      siteConfigs,
      subscribers,
      appointments
    ] = await Promise.all([
      db.project.findMany({ orderBy: { order: 'asc' } }),
      db.skill.findMany({ orderBy: [{ category: 'asc' }, { order: 'asc' }] }),
      db.certificate.findMany({ orderBy: { order: 'asc' } }),
      db.service.findMany({ orderBy: { order: 'asc' } }),
      db.testimonial.findMany({ orderBy: { createdAt: 'desc' } }),
      db.timeline.findMany({ orderBy: { order: 'asc' } }),
      db.socialLink.findMany({ orderBy: { order: 'asc' } }),
      db.contactMessage.findMany({ orderBy: { createdAt: 'desc' } }),
      db.siteConfig.findMany(),
      db.subscriber.findMany({ orderBy: { createdAt: 'desc' } }),
      db.appointment.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);

    // Return skills as-is — TechIcon auto-generates logos from name
    const parsedSkills = skills.map(skill => ({
      ...skill,
      icon: skill.icon || '', // Keep empty; TechIcon handles fallback by name
    }));

    // Parse site configs
    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      if (['stats', 'about_fun_facts', 'typingTexts', 'personalInfo', 'categoryIcons'].includes(config.key)) {
        configMap[config.key] = safeJsonParse(config.value, config.key === 'personalInfo' ? {} : (config.key === 'categoryIcons' ? {} : []));
      } else {
        configMap[config.key] = config.value;
      }
    }

    const smtpConfig = {
      smtp_host: configMap.smtp_host || '',
      smtp_port: configMap.smtp_port || '',
      smtp_user: configMap.smtp_user || '',
      smtp_pass: configMap.smtp_pass || '',
    };

    // Parse JSON fields in projects
    const parsedProjects = projects.map(p => ({
      ...p,
      techStack: safeJsonParse<string[]>(p.techStack, []),
      features: safeJsonParse<string[]>(p.features, []),
      images: safeJsonParse<string[]>(p.images, []),
    }));

    // Parse JSON fields in services
    const parsedServices = services.map(s => ({
      ...s,
      features: safeJsonParse<string[]>(s.features, []),
    }));

    return NextResponse.json({
      projects: parsedProjects,
      skillsData: { skills: parsedSkills },
      certificates,
      services: parsedServices,
      testimonials,
      timeline,
      socialLinks,
      contactMessages,
      smtpConfig,
      siteConfig: configMap,
      subscribers,
      appointments,
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('Failed to fetch all admin data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin data' },
      { status: 500 }
    );
  }
}
