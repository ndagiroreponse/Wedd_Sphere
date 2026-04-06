import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface CustomerBookingEmailRequest {
  email: string;
  name?: string;
  vendorName: string;
  serviceName: string;
  bookingId: string;
  date: string;
  startTime: string;
  endTime: string;
  amount: number;
  notes?: string;
}

export async function POST(req: NextRequest) {
  try {
    const payload = (await req.json()) as CustomerBookingEmailRequest;

    if (!payload.email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (!payload.vendorName || !payload.serviceName) {
      return NextResponse.json(
        { error: "Vendor and service are required" },
        { status: 400 },
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      secure: true,
      auth: {
        user: process.env.GOOGLE_EMAIL,
        pass: process.env.GOOGLE_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.verify();

    const bookingUrl = `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/dashboard/bookings`;

    const message = {
      from: `"Wedding Marketplace" <${process.env.GOOGLE_EMAIL}>`,
      to: payload.email,
      subject: `Booking Confirmed: ${payload.serviceName}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background-color: #f8f3ee; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { padding: 30px; background-color: #fff; border: 1px solid #e8e8e8; border-top: none; }
              .summary { background: #f9fafb; padding: 16px; border-radius: 12px; margin: 20px 0; }
              .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #999; }
              .button { display: inline-block; background: #9f7aea; color: #fff; padding: 12px 24px; border-radius: 8px; text-decoration: none; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1 style="color: #d4a373; margin: 0;">Wedding Marketplace</h1>
              </div>
              <div class="content">
                <h2>Hi ${payload.name?.split(" ")[0] || "there"},</h2>
                <p>Thank you for booking with Wedding Marketplace! Your service is confirmed and we're excited to help make your event special.</p>
                <div class="summary">
                  <p><strong>Booking ID:</strong> ${payload.bookingId}</p>
                  <p><strong>Vendor:</strong> ${payload.vendorName}</p>
                  <p><strong>Service:</strong> ${payload.serviceName}</p>
                  <p><strong>Date:</strong> ${new Date(payload.date).toLocaleDateString()}</p>
                  <p><strong>Time:</strong> ${payload.startTime} - ${payload.endTime}</p>
                  <p><strong>Amount:</strong> ${payload.amount.toLocaleString()} RWF</p>
                  <p><strong>Notes:</strong> ${payload.notes || "No special notes"}</p>
                </div>
                <p>To view your booking details, click the button below:</p>
                <p style="text-align:center;"><a class="button" href="${bookingUrl}">View Booking</a></p>
                <p>If you have any questions, reply to this email or contact your vendor directly.</p>
                <p>Happy planning!</p>
                <p>The Wedding Marketplace Team</p>
              </div>
              <div class="footer">
                © ${new Date().getFullYear()} Wedding Marketplace. All rights reserved.
            </div>
          </body>
        </html>
      `,
    };

    await transporter.sendMail(message);

    return NextResponse.json(
      { message: "Customer booking email sent" },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { message: "Unknown error sending customer booking email" },
      { status: 500 },
    );
  }
}
