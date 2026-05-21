const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const configs = await prisma.siteConfig.findMany();
  console.log('--- SITE CONFIGS ---');
  for (const c of configs) {
    console.log(`Key: ${c.key}`);
    console.log(`Value: ${c.value}`);
    console.log('-----------------');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
