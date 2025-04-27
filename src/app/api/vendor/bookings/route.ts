import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { Booking, Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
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

    const where: Prisma.BookingWhereInput = { vendorId: token.id };
    if (status && status !== "all") {
      where.status = status as Booking["status"];
    }

    const [bookings, total, stats] = await Promise.all([
      prisma.booking.findMany({
        where,
        skip,
        take: limit,
        include: {
          service: true,
          user: true,
        },
        orderBy: { date: "asc" },
      }),
      prisma.booking.count({ where }),
      prisma.booking.groupBy({
        by: ["status"],
        where: { vendorId: token.id },
        _count: { _all: true },
        _sum: { amount: true },
      }),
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
      stats,
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
