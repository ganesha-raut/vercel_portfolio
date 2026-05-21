const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const config = await prisma.siteConfig.findFirst({ where: { key: 'personalInfo' } });
  if (config) {
    const info = JSON.parse(config.value);
    console.log('Old Name:', info.name);
    info.name = 'Ganesha Raut';
    await prisma.siteConfig.update({
      where: { id: config.id },
      data: { value: JSON.stringify(info) }
    });
    console.log('Successfully updated personalInfo.name to Ganesha Raut');
  } else {
    console.log('personalInfo not found in database');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
