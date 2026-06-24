const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

function slugify(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with -
    .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
    .replace(/\-\-+/g, '-')         // Replace multiple - with single -
    .replace(/^-+/, '')             // Trim - from start
    .replace(/-+$/, '');            // Trim - from end
}

async function main() {
  console.log('🔄 Starting backfill of title-based slugs...');

  // 1. Backfill Projects
  const projects = await prisma.project.findMany();
  console.log(`Found ${projects.length} projects to check.`);
  const projectSlugs = new Set();
  for (const p of projects) {
    let slug = slugify(p.title) || 'project';
    let baseSlug = slug;
    let counter = 1;
    while (projectSlugs.has(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    projectSlugs.add(slug);

    await prisma.project.update({
      where: { id: p.id },
      data: {
        slug,
        seoTitle: p.title,
        seoDescription: p.description.slice(0, 155),
        seoKeywords: `${p.category}, Ganesh Raut, Developer`
      }
    });
    console.log(`✅ Set project "${p.title}" slug to "${slug}"`);
  }

  // 2. Backfill Services
  const services = await prisma.service.findMany();
  console.log(`Found ${services.length} services to check.`);
  const serviceSlugs = new Set();
  for (const s of services) {
    let slug = slugify(s.title) || 'service';
    let baseSlug = slug;
    let counter = 1;
    while (serviceSlugs.has(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    serviceSlugs.add(slug);

    await prisma.service.update({
      where: { id: s.id },
      data: {
        slug,
        seoTitle: s.title,
        seoDescription: s.description.slice(0, 155),
        seoKeywords: `Freelance Service, Ganesh Raut, ${s.title}`
      }
    });
    console.log(`✅ Set service "${s.title}" slug to "${slug}"`);
  }

  // 3. Backfill Certificates
  const certs = await prisma.certificate.findMany();
  console.log(`Found ${certs.length} certificates to check.`);
  const certSlugs = new Set();
  for (const c of certs) {
    let slug = slugify(c.title) || 'certificate';
    let baseSlug = slug;
    let counter = 1;
    while (certSlugs.has(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    certSlugs.add(slug);

    await prisma.certificate.update({
      where: { id: c.id },
      data: {
        slug,
        seoTitle: c.title,
        seoDescription: `Verified certificate for ${c.title} issued by ${c.organization}.`,
        seoKeywords: `${c.skills}, Certification, ${c.organization}`
      }
    });
    console.log(`✅ Set certificate "${c.title}" slug to "${slug}"`);
  }

  console.log('🎉 Slug backfill complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
