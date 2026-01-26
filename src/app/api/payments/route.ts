/* eslint-disable @typescript-eslint/no-require-imports */
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";
import nodemailer from "nodemailer";
const PaypackJs = require("paypack-js").default;
require("dotenv").config();

// Configure PayPack with timeout settings
const paypack = PaypackJs.config({
  client_id: process.env.PAYPACK_APPLICATION_ID!,
  client_secret: process.env.PAYPACK_APPLICATION_SECRET!,
  timeout: 30000, // 30 seconds timeout
});

// Clean and format phone number
const cleanPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, "");
  return cleaned;
};

// Validate Rwanda phone number
const isValidRwandaPhone = (phone: string): boolean => {
  const cleanPhone = cleanPhoneNumber(phone);
  const validPrefixes = ["078", "079", "072", "073"];
  return validPrefixes.some((prefix) => cleanPhone.startsWith(prefix));
};

// Helper function to parse time slot and calculate end time
const calculateEndTime = (
  timeSlot: string,
  durationInHours: number
): string => {
  try {
    // Parse time slot (e.g., "05:00 PM")
    const [time, period] = timeSlot.split(" ");
    const [hours, minutes] = time.split(":").map(Number);

    // Convert to 24-hour format
    let hour24 = hours;
    if (period === "PM" && hours !== 12) {
      hour24 += 12;
    } else if (period === "AM" && hours === 12) {
      hour24 = 0;
    }

    // Create date object for calculation
    const startDate = new Date();
    startDate.setHours(hour24, minutes, 0, 0);

    // Add duration
    const endDate = new Date(
      startDate.getTime() + durationInHours * 60 * 60 * 1000
    );

    // Format back to 12-hour format
    return endDate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch (error) {
    console.error("Error calculating end time:", error);
    // Return a default end time if calculation fails
    return timeSlot;
  }
};

// Send payment notification email
async function sendPaymentNotificationEmail(paymentData: {
  amount: number;
  phoneNumber: string;
  vendorName: string;
  services: string[];
  user: {
    name: string;
    email: string;
  };
  paymentMethod: string;
}) {
  if (!process.env.GOOGLE_EMAIL || !process.env.GOOGLE_PASSWORD) {
    return;
  }

  const config = {
    service: "gmail",
    auth: {
      user: process.env.GOOGLE_EMAIL,
      pass: process.env.GOOGLE_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  };

  const transporter = nodemailer.createTransport(config);

  const expirationTime = new Date();
  expirationTime.setHours(expirationTime.getHours() + 8);

  const paymentEmail = {
    from: process.env.GOOGLE_EMAIL,
    to: paymentData.user.email,
    subject: `Wedding Booking Payment Request - ${paymentData.vendorName}`,
    html: `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Wedding Booking Payment Request</title>
      <style>
        body {
          font-family: 'Arial', sans-serif;
          line-height: 1.6;
          margin: 0;
          padding: 0;
          background-color: #f8f9fa;
        }
        .container {
          margin: 0 auto;
          max-width: 600px;
          background-color: #ffffff;
          padding: 0;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #e91e63, #9c27b0);
          color: #ffffff;
          padding: 30px 20px;
          text-align: center;
        }
        .content {
          padding: 30px;
        }
        .payment-details {
          background-color: #f8fafc;
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
          border-left: 4px solid #e91e63;
        }
        .services-list {
          background-color: #fff3e0;
          padding: 15px;
          border-radius: 8px;
          margin: 15px 0;
        }
        .warning {
          background-color: #fee2e2;
          color: #991b1b;
          padding: 15px;
          border-radius: 8px;
          margin: 15px 0;
          font-weight: bold;
        }
        .footer {
          text-align: center;
          padding: 20px;
          color: #64748b;
          background-color: #f8fafc;
        }
        h1 {
          margin: 0;
          font-size: 28px;
        }
        h2 {
          color: #334155;
          margin-top: 0;
          font-size: 20px;
        }
        p {
          margin: 8px 0;
          color: #475569;
        }
        .highlight {
          color: #e91e63;
          font-weight: bold;
        }
        .amount {
          font-size: 24px;
          font-weight: bold;
          color: #e91e63;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💍 Wedding Booking Payment</h1>
        </div>
        <div class="content">
          <p>Dear ${paymentData.user.name},</p>
          
          <p>We have received your booking request for services from <strong>${
            paymentData.vendorName
          }</strong>.</p>
          
          <div class="services-list">
            <h2>📋 Booked Services</h2>
            <ul>
              ${paymentData.services
                .map((service) => `<li>${service}</li>`)
                .join("")}
            </ul>
          </div>

          <div class="payment-details">
            <h2>💳 Payment Details</h2>
            <p><span class="highlight">Amount:</span> <span class="amount">${paymentData.amount.toLocaleString()} RWF</span></p>
            <p><span class="highlight">Phone Number:</span> ${
              paymentData.phoneNumber
            }</p>
            <p><span class="highlight">Payment Method:</span> ${
              paymentData.paymentMethod
            }</p>
          </div>

          <div class="warning">
            <p>⚠️ Important: The payment request expires in 8 hours!</p>
            <p>Expiration Time: ${expirationTime.toLocaleString()}</p>
          </div>

          <div class="payment-details">
            <h2>📱 Payment Instructions</h2>
            <p>1. You will receive a prompt on your phone to confirm the payment</p>
            <p>2. Enter your PIN to complete the transaction</p>
            <p>3. Your booking will be automatically confirmed once payment is processed</p>
            <p>4. You will receive a confirmation email with booking details</p>
          </div>

          <p>If you have any questions or need assistance, please contact our support team.</p>
        </div>
        <div class="footer">
          <p>Best regards,</p>
          <p>🎊 The Wedding Marketplace Team</p>
        </div>
      </div>
    </body>
    </html>`,
  };

  try {
    await transporter.sendMail(paymentEmail);
  } catch (error) {
    console.error("Failed to send payment notification email:", error);
  }
}

// Helper function to safely delete booking and related data
async function deleteBookingWithRelations(bookingId: string) {
  try {
    await prisma.$transaction(
      async (tx) => {
        // Delete related booking services first
        await tx.bookingService.deleteMany({
          where: { bookingId: bookingId },
        });

        // Then delete the booking
        await tx.booking.delete({
          where: { id: bookingId },
        });
      },
      {
        maxWait: 10000, // 10 seconds max wait
        timeout: 15000, // 15 seconds timeout
      }
    );
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const token = await getToken({ req: request });

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let bookingId: string | null = null;

  try {
    const {
      vendorId,
      serviceIds,
      date,
      timeSlot,
      paymentMethod,
      phoneNumber,
      amount,
      guests = 1, // Default guest count
    } = body;

    // Validate required fields
    if (
      !vendorId ||
      !serviceIds?.length ||
      !date ||
      !timeSlot ||
      !paymentMethod ||
      !phoneNumber ||
      !amount
    ) {
      return NextResponse.json(
        { error: "Missing required booking information" },
        { status: 400 }
      );
    }

    // Clean and validate phone number
    const cleanedPhoneNumber = cleanPhoneNumber(phoneNumber);

    if (!isValidRwandaPhone(cleanedPhoneNumber)) {
      return NextResponse.json(
        {
          error:
            "Invalid Rwanda mobile number. Please use format: 078XXXXXXX, 079XXXXXXX, 072XXXXXXX, or 073XXXXXXX",
        },
        { status: 400 }
      );
    }

    // Get user information
    const user = await prisma.user.findUnique({
      where: { id: token.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get vendor information
    const vendor = await prisma.user.findUnique({
      where: { id: vendorId },
    });

    if (!vendor) {
      return NextResponse.json({ error: "Vendor not found" }, { status: 404 });
    }

    // Get services information
    const services = await prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        vendorId: vendorId,
      },
    });

    if (services.length !== serviceIds.length) {
      return NextResponse.json(
        { error: "Some services not found" },
        { status: 404 }
      );
    }

    // Validate amount matches services total
    const totalAmount = services.reduce(
      (sum, service) => sum + service.minPrice,
      0
    );

    if (Math.abs(amount - totalAmount) > 0.01) {
      return NextResponse.json(
        { error: "Amount mismatch with selected services" },
        { status: 400 }
      );
    }

    // Calculate total duration and end time
    const totalDuration = services.reduce(
      (sum, service) => sum + (service.duration || 0),
      0
    );

    const endTime = calculateEndTime(timeSlot, totalDuration);

    // Create booking with extended transaction timeout
    const booking = await prisma.$transaction(
      async (tx) => {
        return await tx.booking.create({
          data: {
            customerId: user.id,
            vendorId: vendorId,
            date: new Date(date),
            startTime: timeSlot,
            endTime: endTime,
            amount: amount,
            guests: guests,
            notes:
              serviceIds.length > 1
                ? `Multiple services: ${services.map((s) => s.name).join(", ")}`
                : services[0]?.name || "Service booking",
            services: {
              create: services.map((service) => ({
                priceAtBooking: service.minPrice,
                service: { connect: { id: service.id } },
              })),
            },
          },
          include: {
            services: true,
          },
        });
      },
      {
        maxWait: 10000, // 10 seconds max wait
        timeout: 15000, // 15 seconds timeout
      }
    );

    bookingId = booking.id;

    // Process payment with retry logic
    let paymentResponse;
    let retryCount = 0;
    const maxRetries = 3;

    while (retryCount < maxRetries) {
      try {
        paymentResponse = await Promise.race([
          paypack.cashin({
            number: cleanedPhoneNumber,
            amount: Math.round(amount),
            environment:
              process.env.NODE_ENV === "development"
                ? "development"
                : "production",
          }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Payment timeout")), 25000)
          ),
        ]);

        break; // Success, exit retry loop
      } catch (error) {
        retryCount++;

        if (retryCount >= maxRetries) {
          throw error;
        }

        // Wait before retry (exponential backoff)
        await new Promise((resolve) =>
          setTimeout(resolve, 1000 * Math.pow(2, retryCount))
        );
      }
    }

    // Create payment record
    const payment = await prisma.payment.create({
      data: {
        vendorId: vendorId,
        customerId: user.id,
        bookingId: booking.id,
        amount: amount,
        method: paymentMethod,
        reference: paymentResponse.data.ref,
        phoneNumber: cleanedPhoneNumber,
        services: {
          create: services.map((service) => ({
            service: { connect: { id: service.id } },
            amount: service.minPrice,
          })),
        },
      },
      include: {
        services: true,
      },
    });

    // Send notification email (don't wait for it to complete)
    sendPaymentNotificationEmail({
      amount: amount,
      phoneNumber: cleanedPhoneNumber,
      vendorName: vendor.businessName || vendor.name || "Wedding Vendor",
      services: services.map((s) => s.name),
      user: {
        name: user.name || "Customer",
        email: user.email || "",
      },
      paymentMethod: paymentMethod,
    }).catch((error) => {
      console.error("Email notification failed:", error);
    });

    // Return success response
    return NextResponse.json({
      success: true,
      bookingId: booking.id,
      paymentId: payment.id,
      reference: payment.reference,
      status: payment.status,
      message:
        payment.status === "COMPLETED"
          ? "Payment processed successfully! Your booking is confirmed."
          : `Payment initiated via ${paymentMethod}. Please check your phone for payment prompt.`,
      booking: {
        id: booking.id,
        vendorName: vendor.businessName || vendor.name,
        services: services.map((s) => ({
          id: s.id,
          name: s.name,
          price: s.minPrice,
        })),
        date: booking.date,
        timeSlot: booking.startTime,
        endTime: booking.endTime,
        amount: booking.amount,
        status: booking.status,
        isPaid: booking.isPaid,
      },
    });
  } catch (error) {
    // Clean up booking if we have a booking ID
    if (bookingId) {
      try {
        await deleteBookingWithRelations(bookingId);
      } catch (deleteError) {
        console.error("Failed to clean up booking after error:", deleteError);
      }
    }

    // Determine error message based on error type
    let errorMessage =
      "Booking or payment processing failed. Please try again later.";
    const errorDetails =
      error instanceof Error ? error.message : "Unknown error";

    if (
      errorDetails.includes("ETIMEDOUT") ||
      errorDetails.includes("timeout")
    ) {
      errorMessage =
        "Payment request timed out. Please check your network connection and try again.";
    } else if (
      errorDetails.includes("ECONNREFUSED") ||
      errorDetails.includes("connect")
    ) {
      errorMessage =
        "Unable to connect to payment service. Please try again later.";
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
      },
      { status: 500 }
    );
  }
}
