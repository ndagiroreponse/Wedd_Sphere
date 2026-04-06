import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../prisma/client";
import { Prisma, BookingStatus } from "@prisma/client";
import { getToken } from "next-auth/jwt";
import { bookingSchema } from "../../../../validations/booking.schema";

export async function GET(req: NextRequest) {
  const token = await getToken({ req: req });

  // Check if the user is authenticated
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 404 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");
    const skip = (page - 1) * limit;
    const where: Prisma.BookingWhereInput = {};

    const userEmail = token.email as string;
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role === "CUSTOMER") {
      where.customerId = user.id;
    } else if (user.role === "VENDOR") {
      where.vendorId = user.id;
    }

    if (
      status &&
      Object.values(BookingStatus).includes(status as BookingStatus)
    ) {
      where.status = status as BookingStatus;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          date: "asc",
        },
      }),
      prisma.booking.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      data: bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req: req });

  // Check if the user is authenticated
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 404 });
  }
  try {
    const body = await req.json();
    const validatedData = bookingSchema.parse(body);

    // Check vendor availability.
    // Use a date-range for the day because stored availability dates may have
    // different time components; matching by exact Date can fail.
    const startOfDay = new Date(validatedData.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const booking = await prisma.$transaction(async (tx) => {
      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          vendorId: validatedData.vendorId,
          customerId: validatedData.customerId || token.id,
          date: validatedData.date,
          startTime: validatedData.startTime,
          endTime: validatedData.endTime,
          guests: validatedData.guests,
          amount: validatedData.amount,
          notes: validatedData.notes,
        },
      });

      // Create notification for vendor
      await tx.notification.create({
        data: {
          userId: token.id,
          type: "BOOKING_REQUEST",
          title: "New Booking Request",
          message: `You have a new booking request from ${
            token.name || "your customer"
          }`,
          referenceId: newBooking.id,
        },
      });

      return newBooking;
    });

    try {
      const [vendorInfo, serviceInfo] = await Promise.all([
        prisma.user.findUnique({
          where: { id: validatedData.vendorId },
          select: { businessName: true, name: true },
        }),
        prisma.service.findUnique({
          where: { id: validatedData.serviceId },
          select: { name: true },
        }),
      ]);

      await fetch(new URL("/api/email/booked", req.url), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          vendorName:
            vendorInfo?.businessName || vendorInfo?.name || "Unknown Vendor",
          serviceName: serviceInfo?.name || "Unknown Service",
          customerName: token.name || token.email || "Customer",
          date: booking.date.toISOString(),
          startTime: booking.startTime,
          endTime: booking.endTime,
          amount: booking.amount,
          notes: booking.notes || "",
        }),
      });

      if (token.email) {
        await fetch(new URL("/api/email/customer-booking", req.url), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: token.email,
            name: token.name || "Customer",
            bookingId: booking.id,
            vendorName:
              vendorInfo?.businessName || vendorInfo?.name || "Unknown Vendor",
            serviceName: serviceInfo?.name || "Unknown Service",
            date: booking.date.toISOString(),
            startTime: booking.startTime,
            endTime: booking.endTime,
            amount: booking.amount,
            notes: booking.notes || "",
          }),
        });
      }
    } catch (emailError) {
      console.error("Booking notification email failed:", emailError);
    }

    return NextResponse.json({ success: true, data: booking }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
