const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const config = await prisma.siteConfig.findFirst({ where: { key: 'personalInfo' } });
  console.log('personalInfo:', config ? JSON.parse(config.value) : 'Not Found');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
