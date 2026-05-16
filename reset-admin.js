const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = 'admin@portfolio.com';
  const newPassword = 'admin'; // Plaintext password, the login route will hash it on first login

  let user = await prisma.user.findUnique({ where: { email } });
  
  if (user) {
    await prisma.user.update({
      where: { email },
      data: { password: newPassword, role: 'admin' }
    });
    console.log('✅ Admin password reset to: admin');
  } else {
    await prisma.user.create({
      data: {
        email,
        name: 'Admin',
        password: newPassword,
        role: 'admin'
      }
    });
    console.log('✅ Admin user created with password: admin');
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
