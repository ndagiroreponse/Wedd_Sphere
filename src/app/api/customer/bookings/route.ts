import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { BookingStatus, Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: Prisma.BookingWhereInput = { customerId: token.id };
    if (status && status !== "all") {
      where.status = status as BookingStatus;
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
        include: {
          service: true,
          user: true,
          reviews: true,
        },
        orderBy: { date: "asc" },
      }),
      prisma.booking.count({ where }),
    ]);

    const budgets = await prisma.budget.findMany({
      where: { userId: token.id },
    });

    const totalBudget = budgets.reduce((acc, budget) => acc + budget.amount, 0);
    const spent = bookings.reduce((acc, booking) => acc + booking.amount, 0);
    const remainingBudget = totalBudget - spent;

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
      totalBudget,
      spent,
      remainingBudget,
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { vendorId, serviceId, date, startTime, endTime, guests, notes } =
      await req.json();

    // Check vendor and service exist
    const service = await prisma.service.findUnique({
      where: { id: serviceId, vendorId },
    });

    if (!service) {
      return NextResponse.json(
        { success: false, message: "Service not found" },
        { status: 404 }
      );
    }

    // Check availability (simplified - would need more robust checking)
    const existingBooking = await prisma.booking.findFirst({
      where: {
        vendorId,
        date: new Date(date),
        OR: [
          {
            startTime: { lt: endTime },
            endTime: { gt: startTime },
          },
        ],
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    });

    if (existingBooking) {
      return NextResponse.json(
        {
          success: false,
          message: "This time slot is already booked",
        },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.create({
      data: {
        vendorId,
        customerId: token.id,
        serviceId,
        date: new Date(date),
        startTime,
        endTime,
        guests,
        notes,
        amount: service.price,
        status: "PENDING",
      },
      include: {
        service: true,
        user: true,
      },
    });

    // TODO: Send notification to vendor

    return NextResponse.json({ success: true, data: booking }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
