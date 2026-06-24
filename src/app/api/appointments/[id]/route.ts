import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import { getAuthenticatedAdmin, unauthorizedResponse } from '@/lib/admin-auth';

// PUT /api/appointments/[id] - Protected route for admin to update status and send reply
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;
    const body = await request.json();
    const { status, reply } = body;

    const appointment = await (db as any).appointment.findUnique({ where: { id } });
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    const previousStatus = appointment.status;

    // Update appointment
    const updated = await (db as any).appointment.update({
      where: { id },
      data: {
        status: status || appointment.status,
        description: appointment.description, // keep original description
      },
    });

    // Send email response to client if status is changed to confirmed or rejected
    if (status && status !== previousStatus && (status === 'confirmed' || status === 'rejected')) {
      const emailSubject = status === 'confirmed' 
        ? `✅ Booking Confirmed: ${appointment.serviceName} - Ganesh Raut`
        : `⚠️ Booking Update: ${appointment.serviceName} - Ganesh Raut`;

      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: sans-serif; background: #f9fafb; padding: 20px; margin: 0;">
          <div style="max-width: 600px; margin: 20px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); border: 1px solid #e5e7eb;">
            <div style="background: ${status === 'confirmed' ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #dc2626, #f87171)'}; padding: 30px; text-align: center; color: white;">
              <h1 style="margin: 0; font-size: 24px;">Booking ${status === 'confirmed' ? 'Confirmed!' : 'Update'}</h1>
            </div>
            
            <div style="padding: 30px;">
              <p style="font-size: 16px; color: #1f2937;">Hi ${appointment.clientName},</p>
              <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
                ${status === 'confirmed' 
                  ? `Your appointment for <strong>${appointment.serviceName}</strong> has been successfully reviewed and <strong>confirmed</strong>!`
                  : `There is an update regarding your booking request for <strong>${appointment.serviceName}</strong>.`}
              </p>

              <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h3 style="margin-top: 0; color: #1f2937; font-size: 15px;">Appointment Details</h3>
                <p style="margin: 5px 0; font-size: 14px; color: #4b5563;"><strong>Service:</strong> ${appointment.serviceName}</p>
                <p style="margin: 5px 0; font-size: 14px; color: #4b5563;"><strong>Date & Time:</strong> <span style="color: #059669; font-weight: bold;">${appointment.dateTime}</span></p>
                <p style="margin: 5px 0; font-size: 14px; color: #4b5563;"><strong>Status:</strong> <span style="text-transform: capitalize; font-weight: bold; color: ${status === 'confirmed' ? '#059669' : '#dc2626'}">${status}</span></p>
              </div>

              ${reply ? `
                <div style="background: #f5f3ff; border-left: 4px solid #7c3aed; padding: 15px; border-radius: 4px; margin: 20px 0;">
                  <h4 style="margin: 0 0 5px; color: #6d28d9; font-size: 14px;">Ganesha's Response:</h4>
                  <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${reply}</p>
                </div>
              ` : ''}

              <p style="font-size: 14px; color: #4b5563; line-height: 1.6; margin-top: 25px;">
                If you have any questions or need to make adjustments, please reply to this email directly at <a href="mailto:ganeshraut.contact@gmail.com">ganeshraut.contact@gmail.com</a>.
              </p>

              <p style="font-size: 14px; color: #1f2937; margin-top: 30px; font-weight: bold;">
                Best regards,<br/>
                Ganesh Raut Portfolio
              </p>
            </div>
            
            <div style="background: #f9fafb; padding: 16px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="color: #9ca3af; font-size: 12px; margin: 0;">© ${new Date().getFullYear()} Ganesh Raut. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      sendEmail(appointment.clientEmail, emailSubject, emailHtml).catch((err) =>
        console.error('Failed to send confirmation email to client:', err)
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Failed to update appointment:', error);
    return NextResponse.json({ error: 'Failed to update appointment' }, { status: 500 });
  }
}

// DELETE /api/appointments/[id] - Protected route for admin to delete appointment
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin(request);
    if (!admin) return unauthorizedResponse();

    const { id } = await params;

    const appointment = await (db as any).appointment.findUnique({ where: { id } });
    if (!appointment) {
      return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });
    }

    await (db as any).appointment.delete({ where: { id } });

    return NextResponse.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    console.error('Failed to delete appointment:', error);
    return NextResponse.json({ error: 'Failed to delete appointment' }, { status: 500 });
  }
}
