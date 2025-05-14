// lib/email.ts
import nodemailer from "nodemailer";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

interface Booking {
  service: { name: string };
  date: string | Date;
  startTime: string;
  endTime: string;
  customer: { user: { name: string } };
  vendor: { businessName: string };
  id: string;
}

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

export async function sendEmail({ to, subject, html }: EmailOptions) {
  await transporter.sendMail({
    from: `"Wedding Vendor Marketplace" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });
}

export const emailTemplates = {
  bookingRequest: (booking: Booking) => ({
    subject: `New Booking Request - ${booking.service.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">New Booking Request</h2>
        <p>You have a new booking request for:</p>
        <ul>
          <li><strong>Service:</strong> ${booking.service.name}</li>
          <li><strong>Date:</strong> ${new Date(
            booking.date
          ).toLocaleDateString()}</li>
          <li><strong>Time:</strong> ${booking.startTime} - ${
      booking.endTime
    }</li>
          <li><strong>Customer:</strong> ${booking.customer.user.name}</li>
        </ul>
        <p>Please respond to this request within 48 hours.</p>
        <a href="${process.env.NEXT_PUBLIC_BASE_URL}/vendor/bookings/${
      booking.id
    }" style="display: inline-block; padding: 10px 20px; background-color: #7c3aed; color: white; text-decoration: none; border-radius: 4px;">View Booking</a>
      </div>
    `,
  }),
  bookingConfirmation: (booking: Booking) => ({
    subject: `Booking Confirmed - ${booking.service.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">Booking Confirmed</h2>
        <p>Your booking with ${
          booking.vendor.businessName
        } has been confirmed!</p>
        <ul>
          <li><strong>Service:</strong> ${booking.service.name}</li>
          <li><strong>Date:</strong> ${new Date(
            booking.date
          ).toLocaleDateString()}</li>
          <li><strong>Time:</strong> ${booking.startTime} - ${
      booking.endTime
    }</li>
        </ul>
        <a href="${process.env.NEXT_PUBLIC_BASE_URL}/bookings/${
      booking.id
    }" style="display: inline-block; padding: 10px 20px; background-color: #7c3aed; color: white; text-decoration: none; border-radius: 4px;">View Booking</a>
      </div>
    `,
  }),
  sendBookingEmail: (booking: Booking) => ({
    subject: `Booking Request - ${booking.service.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #7c3aed;">Booking Request</h2>
        <p>You have a new booking request from ${
          booking.customer.user.name
        } for:</p>
        <ul>
          <li><strong>Service:</strong> ${booking.service.name}</li>
          <li><strong>Date:</strong> ${new Date(
            booking.date
          ).toLocaleDateString()}</li>
          <li><strong>Time:</strong> ${booking.startTime} - ${
      booking.endTime
    }</li>
        </ul>
        <a href="${process.env.NEXT_PUBLIC_BASE_URL}/vendor/bookings/${
      booking.id
    }" style="display: inline-block; padding: 10px 20px; background-color: #7c3aed; color: white; text-decoration: none; border-radius: 4px;">View Booking</a>
      </div>
    `,
  }),
};
