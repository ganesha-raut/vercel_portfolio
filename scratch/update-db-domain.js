const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Database Domain Migration Script ---');
  
  // 1. Update Services
  const services = await prisma.service.findMany();
  console.log(`Found ${services.length} services in DB.`);
  for (const s of services) {
    let updated = false;
    const updatePayload = {};

    if (s.seoCanonical && s.seoCanonical.includes('ganeshraut.vercel.app')) {
      updatePayload.seoCanonical = s.seoCanonical.replace(/ganeshraut\.vercel\.app/g, 'ganesharaut.in');
      updated = true;
    }

    if (s.seoJsonLd && s.seoJsonLd.includes('ganeshraut.vercel.app')) {
      updatePayload.seoJsonLd = s.seoJsonLd.replace(/ganeshraut\.vercel\.app/g, 'ganesharaut.in');
      updated = true;
    }

    if (updated) {
      await prisma.service.update({
        where: { id: s.id },
        data: updatePayload
      });
      console.log(`Updated service "${s.title}" (slug: ${s.slug}) domain references.`);
    }
  }

  // 2. Update SiteConfig
  const configs = await prisma.siteConfig.findMany();
  console.log(`Found ${configs.length} site config rows.`);
  for (const c of configs) {
    if (c.value && c.value.includes('ganeshraut.vercel.app')) {
      const newValue = c.value.replace(/ganeshraut\.vercel\.app/g, 'ganesharaut.in');
      await prisma.siteConfig.update({
        where: { id: c.id },
        data: { value: newValue }
      });
      console.log(`Updated siteConfig key "${c.key}" domain references.`);
    }
  }

  // 3. Update Projects if any references exist in readmes or liveUrl
  const projects = await prisma.project.findMany();
  console.log(`Found ${projects.length} projects in DB.`);
  for (const p of projects) {
    let updated = false;
    const updatePayload = {};

    if (p.liveUrl && p.liveUrl.includes('ganeshraut.vercel.app')) {
      updatePayload.liveUrl = p.liveUrl.replace(/ganeshraut\.vercel\.app/g, 'ganesharaut.in');
      updated = true;
    }

    if (updated) {
      await prisma.project.update({
        where: { id: p.id },
        data: updatePayload
      });
      console.log(`Updated project "${p.title}" domain references.`);
    }
  }

  console.log('Migration completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during migration:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
