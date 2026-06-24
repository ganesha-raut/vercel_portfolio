const nodemailer = require('nodemailer');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const configs = await prisma.siteConfig.findMany({
      where: { key: { in: ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass'] } },
    });

    const configMap = {};
    for (const c of configs) {
      configMap[c.key] = c.value;
    }

    const host = configMap['smtp_host'];
    const port = parseInt(configMap['smtp_port'], 10);
    const user = configMap['smtp_user'];
    const pass = configMap['smtp_pass'];

    console.log(`Testing SMTP with Host: ${host}, Port: ${port}, User: ${user}`);
    
    const transporter = nodemailer.createTransport({
      host: host,
      port: port,
      secure: port === 465, // true for 465, false for 587
      auth: {
        user: user,
        pass: pass,
      },
      // Often required for local development environment ssl validation issues
      tls: {
        rejectUnauthorized: false
      }
    });

    console.log('Verifying connection...');
    await transporter.verify();
    console.log('SMTP Connection verified successfully!');

    console.log('Sending test email to user email: ganeshraut.contact@gmail.com ...');
    const info = await transporter.sendMail({
      from: `"Ganesh Portfolio Test" <${user}>`,
      to: 'ganeshraut.contact@gmail.com',
      subject: 'SMTP Connection Test',
      html: '<h3>Hello!</h3><p>If you see this email, your SMTP configuration is working perfectly.</p>',
    });

    console.log('Email sent successfully! Message ID:', info.messageId);
  } catch (err) {
    console.error('SMTP test failed with error:');
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
