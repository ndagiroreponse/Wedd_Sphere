import { NextResponse } from "next/server";
import prisma from "../../../../../../prisma/client";

export async function GET() {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfPreviousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1
    );

    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const [
      totalBookingsThisMonth,
      totalBookingsLastMonth,
      pendingThisMonth,
      pendingLastMonth,
      completedThisMonth,
      completedLastMonth,
      revenueThisMonth,
      revenueLastMonth,
    ] = await Promise.all([
      prisma.booking.count({
        where: {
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
          status: "PENDING",
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),
      prisma.booking.count({
        where: {
          status: "PENDING",
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),
      prisma.booking.count({
        where: {
          status: "COMPLETED",
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),
      prisma.booking.count({
        where: {
          status: "COMPLETED",
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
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
    ]);

    const bookingGrowth = calculateGrowth(
      totalBookingsThisMonth,
      totalBookingsLastMonth
    );
    const pendingGrowth = calculateGrowth(pendingThisMonth, pendingLastMonth);
    const completedGrowth = calculateGrowth(
      completedThisMonth,
      completedLastMonth
    );
    const revenueGrowth = calculateGrowth(
      revenueThisMonth._sum.amount || 0,
      revenueLastMonth._sum.amount || 0
    );

    return NextResponse.json({
      success: true,
      data: {
        totalBookingsThisMonth,
        bookingGrowth: bookingGrowth.toFixed(1),
        pendingThisMonth,
        pendingGrowth: pendingGrowth.toFixed(1),
        completedThisMonth,
        completedGrowth: completedGrowth.toFixed(1),
        revenueThisMonth: revenueThisMonth._sum.amount || 0,
        revenueGrowth: revenueGrowth.toFixed(1),
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
