const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const projects = await prisma.project.findMany();
  for (const p of projects) {
    console.log(`TITLE: ${p.title}`);
    console.log(`DESCRIPTION: ${p.description.substring(0, 100)}`);
    console.log(`IMAGE: ${p.image}`);
    console.log(`LIVE URL: ${p.liveUrl}`);
    console.log('---');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
