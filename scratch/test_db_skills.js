const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const skills = await prisma.skill.findMany();
  console.log('--- ALL SKILLS ---');
  console.log(JSON.stringify(skills, null, 2));
  console.log(`Total skills: ${skills.length}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
