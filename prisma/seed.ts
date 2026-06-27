import { PrismaClient } from '@prisma/client';
import {
  personalInfo,
  stats,
  typingTexts,
  projects,
  skillCategories,
  certificates,
  services,
  testimonials,
  timeline,
} from '../src/lib/portfolio-data';

const prisma = new PrismaClient();

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

async function main() {
  console.log('🌱 Seeding database...\n');

  // 1. Create default admin user
  const admin = await prisma.user.create({
    data: {
      email: 'admin@portfolio.com',
      name: 'Admin',
      password: '$2b$10$rQ7ZMH1VOk8GyGPQG7fP3Ot2VBzKBgKMoeHQf7T8Y3d0n1R1t3Oym',
      role: 'admin',
    },
  });
  console.log(`✅ Created admin user: ${admin.email}`);

  // 2. Seed all projects
  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    const project = await prisma.project.create({
      data: {
        title: p.title,
        slug: (p as any).slug || slugify(p.title),
        description: p.description,
        category: p.category,
        image: p.image,
        images: JSON.stringify(p.images),
        techStack: JSON.stringify(p.techStack),
        features: JSON.stringify(p.features),
        githubUrl: p.githubUrl,
        liveUrl: p.liveUrl,
        readme: p.readme,
        views: p.views,
        likes: p.likes,
        featured: p.featured,
        order: i,
      },
    });
    console.log(`✅ Created project: ${project.title}`);
  }

  // 3. Seed all skills
  for (const category of skillCategories) {
    for (let i = 0; i < category.skills.length; i++) {
      const s = category.skills[i];
      const skill = await prisma.skill.create({
        data: {
          name: s.name,
          category: category.name,
          icon: category.icon,
          level: s.level,
          order: i,
        },
      });
      console.log(`✅ Created skill: ${skill.name} (${skill.category})`);
    }
  }

  // 4. Seed all certificates
  for (let i = 0; i < certificates.length; i++) {
    const c = certificates[i];
    const cert = await prisma.certificate.create({
      data: {
        title: c.title,
        slug: (c as any).slug || slugify(c.title),
        organization: c.organization,
        issueDate: c.issueDate,
        image: c.image,
        verifyUrl: c.verifyUrl,
        skills: c.skills,
        order: i,
      },
    });
    console.log(`✅ Created certificate: ${cert.title}`);
  }

  // 5. Seed all services
  for (let i = 0; i < services.length; i++) {
    const s = services[i];
    const service = await prisma.service.create({
      data: {
        title: s.title,
        slug: (s as any).slug || slugify(s.title),
        description: s.description,
        icon: s.icon,
        posterImage: (s as any).posterImage || '',
        price: s.price,
        features: JSON.stringify(s.features),
        popular: s.popular,
        order: i,
      },
    });
    console.log(`✅ Created service: ${service.title}`);
  }

  // 6. Seed all testimonials (with status: "approved")
  for (const t of testimonials) {
    const testimonial = await prisma.testimonial.create({
      data: {
        name: t.name,
        role: t.role,
        company: t.company,
        content: t.content,
        rating: t.rating,
        status: 'approved',
      },
    });
    console.log(`✅ Created testimonial: ${testimonial.name}`);
  }

  // 7. Seed all timeline entries
  for (let i = 0; i < timeline.length; i++) {
    const tl = timeline[i];
    const entry = await prisma.timeline.create({
      data: {
        year: tl.year,
        title: tl.title,
        description: tl.description,
        order: i,
      },
    });
    console.log(`✅ Created timeline: ${entry.year} - ${entry.title}`);
  }

  // 8. Seed site config
  await prisma.siteConfig.create({
    data: {
      key: 'personalInfo',
      value: JSON.stringify(personalInfo),
    },
  });
  console.log('✅ Created siteConfig: personalInfo');

  await prisma.siteConfig.create({
    data: {
      key: 'stats',
      value: JSON.stringify(stats),
    },
  });
  console.log('✅ Created siteConfig: stats');

  await prisma.siteConfig.create({
    data: {
      key: 'typingTexts',
      value: JSON.stringify(typingTexts),
    },
  });
  console.log('✅ Created siteConfig: typingTexts');

  // Seed social links from personalInfo.social
  const socials = personalInfo.social;
  const socialEntries = [
    { platform: 'GitHub', url: socials.github, icon: 'github', order: 0 },
    { platform: 'LinkedIn', url: socials.linkedin, icon: 'linkedin', order: 1 },
    { platform: 'Twitter', url: socials.twitter, icon: 'twitter', order: 2 },
    { platform: 'Portfolio', url: socials.portfolio, icon: 'globe', order: 3 },
  ];
  for (const s of socialEntries) {
    const link = await prisma.socialLink.create({
      data: {
        platform: s.platform,
        url: s.url,
        icon: s.icon,
        order: s.order,
        visible: true,
      },
    });
    console.log(`✅ Created social link: ${link.platform}`);
  }

  console.log('\n🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
