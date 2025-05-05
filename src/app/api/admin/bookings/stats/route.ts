import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../../prisma/client";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "CUSTOMER") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPreviousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const startOfPreviousDay = new Date(now);
    startOfPreviousDay.setDate(startOfPreviousDay.getDate() - 1);
    startOfPreviousDay.setHours(0, 0, 0, 0);

    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const [
      totalBookings,
      bookingsThisMonth,
      bookingsLastMonth,
      bookingsToday,
      bookingsYesterday,
      pendingBookings,
      revenueThisMonth,
      revenueLastMonth,
      activeCustomers,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({
        where: {
          vendorId: token.id,
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),
      prisma.booking.count({
        where: {
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),
      prisma.booking.count({
        where: {
          createdAt: {
            gte: startOfDay,
          },
        },
      }),
      prisma.booking.count({
        where: {
          createdAt: {
            gte: startOfPreviousDay,
            lt: startOfDay,
          },
        },
      }),
      prisma.booking.count({
        where: {
          status: "PENDING",
        },
      }),
      prisma.booking.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),
      prisma.booking.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),
      prisma.user.count({
        where: {
          role: "CUSTOMER",
          bookings: {
            some: {
              createdAt: {
                gte: startOfMonth,
              },
            },
          },
        },
      }),
    ]);

    const bookingGrowth = calculateGrowth(bookingsThisMonth, bookingsLastMonth);
    const revenueGrowth = calculateGrowth(
      revenueThisMonth._sum.amount || 0,
      revenueLastMonth._sum.amount || 0
    );

    return NextResponse.json({
      data: {
        totalBookings,
        bookingsThisMonth,
        bookingGrowth: bookingGrowth.toFixed(1),
        bookingsToday,
        bookingsYesterday,
        pendingBookings,
        revenueThisMonth: revenueThisMonth._sum.amount || 0,
        revenueGrowth: revenueGrowth.toFixed(1),
        activeCustomers,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
