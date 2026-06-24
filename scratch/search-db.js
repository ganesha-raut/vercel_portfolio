const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const searchTerm = 'lottie';
  console.log(`Searching all tables in database for: ${searchTerm}`);

  const tables = [
    'user',
    'project',
    'skill',
    'certificate',
    'service',
    'testimonial',
    'contactMessage',
    'subscriber',
    'siteConfig',
    'socialLink',
    'timeline'
  ];

  for (const table of tables) {
    try {
      const records = await prisma[table].findMany();
      for (const record of records) {
        const str = JSON.stringify(record);
        if (str.toLowerCase().includes(searchTerm.toLowerCase())) {
          console.log(`Found in table ${table}:`, record);
        }
      }
    } catch (err) {
      console.error(`Error searching table ${table}:`, err);
    }
  }
  console.log('Search complete.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
