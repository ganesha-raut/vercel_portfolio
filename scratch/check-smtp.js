const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const smtpKeys = ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass'];
    const configs = await prisma.siteConfig.findMany({
      where: { key: { in: smtpKeys } },
    });

    console.log('--- CURRENT SMTP DATABASE CONFIGURATIONS ---');
    for (const c of configs) {
      if (c.key === 'smtp_pass') {
        console.log(`smtp_pass: "${c.value}" (Length: ${c.value.length}, IsMasked: ${c.value === '••••••••'})`);
      } else {
        console.log(`${c.key}: "${c.value}"`);
      }
    }
  } catch (err) {
    console.error('Error fetching SMTP config:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
