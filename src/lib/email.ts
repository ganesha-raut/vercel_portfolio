import net from 'net';
import { db } from '@/lib/db';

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

function sendCommand(socket: net.Socket, command: string): void {
  socket.write(command + '\r\n');
}

function readResponse(socket: net.Socket, expectedCode: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    const timeout = setTimeout(() => {
      reject(new Error('SMTP response timeout'));
    }, 15000);

    const onData = (chunk: Buffer) => {
      data += chunk.toString();
      // SMTP responses end with \r\n and multi-line has hyphen after code
      const lines = data.split('\r\n').filter(Boolean);
      const lastLine = lines[lines.length - 1];
      if (lastLine && /^\d{3}\s/.test(lastLine)) {
        clearTimeout(timeout);
        socket.removeListener('data', onData);
        const code = parseInt(lastLine.substring(0, 3), 10);
        if (code === expectedCode || (expectedCode >= 200 && code < 400)) {
          resolve(data);
        } else {
          reject(new Error(`SMTP error: ${data}`));
        }
      }
    };

    socket.on('data', onData);
  });
}

async function sendSmtpEmail(
  config: SmtpConfig,
  to: string,
  subject: string,
  htmlBody: string
): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({
      host: config.host,
      port: config.port,
      timeout: 15000,
    });

    socket.setEncoding('utf-8');

    socket.on('error', (err) => {
      console.error('SMTP connection error:', err.message);
      resolve(false);
    });

    socket.on('timeout', () => {
      console.error('SMTP connection timeout');
      socket.destroy();
      resolve(false);
    });

    const from = config.user;

    const steps: Array<{ cmd: string; code: number }> = [
      { cmd: '', code: 220 }, // Wait for server greeting
      { cmd: `EHLO ${config.host}`, code: 250 },
      { cmd: 'STARTTLS', code: 220 },
    ];

    // For non-TLS connections, skip STARTTLS
    const isSecurePort = config.port === 465;
    if (!isSecurePort) {
      steps.splice(2, 1); // Remove STARTTLS
    }

    steps.push(
      { cmd: `MAIL FROM:<${from}>`, code: 250 },
      { cmd: `RCPT TO:<${to}>`, code: 250 },
      { cmd: 'DATA', code: 354 },
    );

    let stepIndex = 0;

    const processStep = async () => {
      try {
        while (stepIndex < steps.length) {
          const step = steps[stepIndex];
          if (step.cmd) {
            sendCommand(socket, step.cmd);
          }
          await readResponse(socket, step.code);
          stepIndex++;
        }

        // Send email data
        const boundary = '----=_Part_' + Date.now();
        const emailData = [
          `From: "Ganesh Portfolio" <${from}>`,
          `To: <${to}>`,
          `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
          `MIME-Version: 1.0`,
          `Content-Type: multipart/alternative; boundary="${boundary}"`,
          '',
          `--${boundary}`,
          'Content-Type: text/html; charset=UTF-8',
          'Content-Transfer-Encoding: base64',
          '',
          Buffer.from(htmlBody).toString('base64'),
          '',
          `--${boundary}--`,
          '.',
        ].join('\r\n');

        socket.write(emailData + '\r\n');

        // Wait for DATA acceptance
        const dataResponse = await readResponse(socket, 250);
        console.log('Email sent successfully:', dataResponse.trim());

        sendCommand(socket, 'QUIT');
        resolve(true);
      } catch (err) {
        console.error('SMTP step error:', (err as Error).message);
        try {
          sendCommand(socket, 'QUIT');
        } catch {
          socket.destroy();
        }
        resolve(false);
      }
    };

    socket.on('connect', () => {
      processStep();
    });
  });
}

export async function sendEmail(to: string, subject: string, htmlBody: string): Promise<boolean> {
  const config = await getSmtpConfig();
  if (!config) {
    console.log('SMTP not configured, skipping email to:', to);
    return false;
  }

  try {
    return await sendSmtpEmail(config, to, subject, htmlBody);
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
