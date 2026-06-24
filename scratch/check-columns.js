const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const project = await prisma.project.findFirst();
  console.log('Project schema columns/sample:', project);
  const service = await prisma.service.findFirst();
  console.log('Service schema columns/sample:', service);
  const cert = await prisma.certificate.findFirst();
  console.log('Certificate schema columns/sample:', cert);
}

main().catch(console.error).finally(() => prisma.$disconnect());
