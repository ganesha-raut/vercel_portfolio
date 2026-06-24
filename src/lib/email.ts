import { db } from '@/lib/db';
import nodemailer from 'nodemailer';

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
}

async function getSmtpConfig(): Promise<SmtpConfig | null> {
  try {
    const smtpKeys = ['smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass'];
    const configs = await db.siteConfig.findMany({
      where: { key: { in: smtpKeys } },
    });

    const configMap: Record<string, string> = {};
    for (const config of configs) {
      configMap[config.key] = config.value;
    }

    const host = configMap['smtp_host'] || '';
    const port = parseInt(configMap['smtp_port'] || '0', 10);
    const user = configMap['smtp_user'] || '';
    const pass = configMap['smtp_pass'] || '';

    if (!host || !port || !user || !pass) {
      return null;
    }

    return { host, port, user, pass };
  } catch (error) {
    console.error('Failed to read SMTP config:', error);
    return null;
  }
}

export async function sendEmail(to: string, subject: string, htmlBody: string): Promise<boolean> {
  const config = await getSmtpConfig();
  if (!config) {
    console.log('SMTP not configured, skipping email to:', to);
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: {
        user: config.user,
        pass: config.pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    const info = await transporter.sendMail({
      from: `"Ganesh Portfolio" <${config.user}>`,
      to,
      subject,
      html: htmlBody,
    });

    console.log('Message sent: %s', info.messageId);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

export function buildConfirmationEmailHtml(name: string, subject: string, message: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f9fafb; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #7c3aed, #06b6d4); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">Thanks for reaching out!</h1>
    </div>
    <div style="padding: 30px;">
      <p style="color: #1f2937; font-size: 16px; margin: 0 0 16px;">Hi ${name},</p>
      <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
        Thank you for contacting me! I&apos;ve received your message and will get back to you as soon as possible.
      </p>
      <div style="background: #f3f4f6; border-radius: 8px; padding: 16px; margin: 0 0 16px;">
        <p style="color: #6b7280; font-size: 12px; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Your Message</p>
        <p style="color: #1f2937; font-size: 14px; margin: 0 0 4px;"><strong>Subject:</strong> ${subject}</p>
        <p style="color: #4b5563; font-size: 14px; margin: 0; line-height: 1.5;">${message.length > 200 ? message.substring(0, 200) + '...' : message}</p>
      </div>
      <p style="color: #4b5563; font-size: 14px; margin: 0;">
        Ganesh will reply soon. Looking forward to connecting with you!
      </p>
    </div>
    <div style="background: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">This is an auto-reply from Ganesh&apos;s Portfolio</p>
    </div>
  </div>
</body>
</html>`;
}

export function buildWelcomeEmailHtml(email: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f9fafb; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #7c3aed, #06b6d4); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">Welcome!</h1>
    </div>
    <div style="padding: 30px;">
      <p style="color: #1f2937; font-size: 16px; margin: 0 0 16px;">Hello!</p>
      <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
        Thank you for subscribing to my newsletter! You&apos;ll receive updates about new projects, blog posts, and other exciting content.
      </p>
      <p style="color: #4b5563; font-size: 14px; margin: 0;">
        Stay tuned for great things ahead!
      </p>
    </div>
    <div style="background: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">You subscribed with ${email} from Ganesh&apos;s Portfolio</p>
    </div>
  </div>
</body>
</html>`;
}

export function buildReplyEmailHtml(name: string, originalSubject: string, replyText: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f9fafb; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
    <div style="background: linear-gradient(135deg, #7c3aed, #06b6d4); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">Reply from Ganesh</h1>
    </div>
    <div style="padding: 30px;">
      <p style="color: #1f2937; font-size: 16px; margin: 0 0 16px;">Hi ${name},</p>
      <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
        Here is a reply to your message:
      </p>
      <div style="background: #f3f4f6; border-radius: 8px; padding: 16px; margin: 0 0 16px;">
        <p style="color: #6b7280; font-size: 12px; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Re: ${originalSubject}</p>
        <p style="color: #1f2937; font-size: 14px; margin: 0; line-height: 1.5; white-space: pre-wrap;">${replyText}</p>
      </div>
      <p style="color: #4b5563; font-size: 14px; margin: 0;">
        Feel free to reply if you have any more questions!
      </p>
    </div>
    <div style="background: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">This is a reply from Ganesh&apos;s Portfolio</p>
    </div>
  </div>
</body>
</html>`;
}

export function buildAdminNotificationEmailHtml(name: string, email: string, subject: string, message: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: sans-serif; background: #f9fafb; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px;">
    <h2 style="color: #1f2937; margin-top: 0;">New Contact Form Submission</h2>
    <p><strong>From:</strong> ${name} &lt;${email}&gt;</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
    <p style="color: #4b5563; white-space: pre-wrap;">${message}</p>
  </div>
</body>
</html>`;
}
