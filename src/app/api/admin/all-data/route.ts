import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { safeJsonParse } from '@/lib/json-utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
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
      subscribers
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
    ]);

    // Parse skills
    const parsedSkills = skills.map(skill => ({
      ...skill,
      icon: skill.icon || '💻',
    }));

    // Parse site configs
    const configMap: Record<string, unknown> = {};
    for (const config of siteConfigs) {
      if (['stats', 'about_fun_facts', 'typingTexts', 'personalInfo'].includes(config.key)) {
        configMap[config.key] = safeJsonParse(config.value, config.key === 'personalInfo' ? {} : []);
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

    return NextResponse.json({
      projects,
      skillsData: { skills: parsedSkills },
      certificates,
      services,
      testimonials,
      timeline,
      socialLinks,
      contactMessages,
      smtpConfig,
      siteConfig: configMap,
      subscribers,
    });
  } catch (error) {
    console.error('Failed to fetch all admin data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch admin data' },
      { status: 500 }
    );
  }
}
