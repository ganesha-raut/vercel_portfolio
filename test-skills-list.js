const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const skills = await prisma.skill.findMany();
  console.log('--- SKILLS LIST ---');
  console.log(JSON.stringify(skills, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
