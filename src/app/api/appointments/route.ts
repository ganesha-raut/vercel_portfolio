import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';
import { rateLimit } from '@/lib/rate-limiter';

// POST /api/appointments - Public route for chatbot to create appointment
export async function POST(request: Request) {
  try {
    const clientIp = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() || '127.0.0.1';
    const limitRes = await rateLimit(`appointment:${clientIp}`, 3, 60);
    if (!limitRes.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': String(limitRes.limit),
            'X-RateLimit-Remaining': String(limitRes.remaining),
            'X-RateLimit-Reset': String(limitRes.reset),
          },
        }
      );
    }

    const body = await request.json();
    const {
      serviceId,
      serviceName,
      clientName,
      clientEmail,
      clientPhone,
      description,
      dateTime,
    } = body;

    if (!clientName || !clientEmail || !dateTime) {
      return NextResponse.json(
        { error: 'Name, email, and preferred date/time are required' },
        { status: 400 }
      );
    }

    // Save to database
    const appointment = await (db as any).appointment.create({
      data: {
        serviceId: serviceId || null,
        serviceName: serviceName || 'General Consultation',
        clientName,
        clientEmail,
        clientPhone: clientPhone || '',
        description: description || '',
        dateTime,
        status: 'pending',
      },
    });

    // Fetch admin email to send notification
    let adminEmail = 'ganeshraut.contact@gmail.com'; // fallback
    try {
      const config = await db.siteConfig.findUnique({ where: { key: 'personalInfo' } });
      if (config?.value) {
        const info = JSON.parse(config.value);
        if (info.email) adminEmail = info.email;
      }
    } catch (dbErr) {
      console.error('Failed to load admin email from config:', dbErr);
    }

    // Build structured email for admin
    const emailSubject = `📅 New Appointment Request: ${appointment.serviceName}`;
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"></head>
      <body style="font-family: sans-serif; background: #f9fafb; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; border: 1px solid #e5e7eb; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
          <h2 style="color: #7c3aed; margin-top: 0; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">📅 New Appointment Booking</h2>
          <p style="font-size: 15px; color: #1f2937;">You have received a new consultation request through your AI Assistant.</p>
          
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr style="background: #f9fafb;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb; width: 35%;">Service</td>
              <td style="padding: 10px; border: 1px solid #e5e7eb;">${appointment.serviceName}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Client Name</td>
              <td style="padding: 10px; border: 1px solid #e5e7eb;">${appointment.clientName}</td>
            </tr>
            <tr style="background: #f9fafb;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Client Email</td>
              <td style="padding: 10px; border: 1px solid #e5e7eb;"><a href="mailto:${appointment.clientEmail}">${appointment.clientEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Client Phone</td>
              <td style="padding: 10px; border: 1px solid #e5e7eb;">${appointment.clientPhone || 'Not provided'}</td>
            </tr>
            <tr style="background: #f9fafb;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Date & Time</td>
              <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #0891b2;">${appointment.dateTime}</td>
            </tr>
          </table>

          <div style="background: #f5f3ff; border-left: 4px solid #7c3aed; padding: 15px; border-radius: 4px; margin-bottom: 20px;">
            <h4 style="margin: 0 0 5px; color: #6d28d9;">Client Requirements / Problem</h4>
            <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${appointment.description || 'No details provided.'}</p>
          </div>

          <p style="font-size: 14px; color: #4b5563;">You can review, confirm, or reject this appointment directly in your admin panel.</p>
          
          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_API_URL || 'https://ganeshraut.vercel.app'}/#lordthongs" style="background: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Go to Admin Dashboard</a>
          </div>
        </div>
      </body>
      </html>
    `;

    // Send email to admin asynchronously (don't block response)
    sendEmail(adminEmail, emailSubject, emailHtml).catch((err) =>
      console.error('Failed to send admin appointment email:', err)
    );

    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    console.error('Failed to create appointment:', error);
    return NextResponse.json({ error: 'Failed to create appointment' }, { status: 500 });
  }
}

// GET /api/appointments - Protected route for admin to list all appointments
export async function GET(request: Request) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const appointments = await (db as any).appointment.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Failed to fetch appointments:', error);
    return NextResponse.json({ error: 'Failed to fetch appointments' }, { status: 500 });
  }
}
