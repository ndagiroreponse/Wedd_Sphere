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
        include: {
          vendor: {
            include: {
              location: true,
            },
          },
          service: true,
          customer: {
            include: {
              user: true,
            },
          },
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

    // Check vendor availability
    const isAvailable = await prisma.availability.findFirst({
      where: {
        vendorId: validatedData.vendorId,
        date: validatedData.date,
        startTime: validatedData.startTime,
        endTime: validatedData.endTime,
        isBooked: false,
      },
    });

    if (!isAvailable) {
      return NextResponse.json(
        { success: false, message: "Vendor is not available at this time" },
        { status: 400 }
      );
    }

    const booking = await prisma.$transaction(async (tx) => {
      // Create booking
      const newBooking = await tx.booking.create({
        data: {
          vendorId: validatedData.vendorId,
          customerId: validatedData.customerId,
          serviceId: validatedData.serviceId,
          date: validatedData.date,
          startTime: validatedData.startTime,
          endTime: validatedData.endTime,
          guests: validatedData.guests,
          amount: validatedData.amount,
          notes: validatedData.notes,
        },
        include: {
          vendor: {
            include: {
              user: true,
            },
          },
          service: true,
          customer: {
            include: {
              user: true,
            },
          },
        },
      });

      // Mark availability as booked
      await tx.availability.update({
        where: { id: isAvailable.id },
        data: { isBooked: true },
      });

      // Create notification for vendor
      await tx.notification.create({
        data: {
          userId: newBooking.vendor.userId,
          type: "BOOKING_REQUEST",
          title: "New Booking Request",
          message: `You have a new booking request from ${newBooking.customer.user.name}`,
          referenceId: newBooking.id,
        },
      });

      return newBooking;
    });

    return NextResponse.json({ success: true, data: booking }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
