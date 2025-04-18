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
    const startOfDay = new Date(now.setHours(0, 0, 0, 0));
    const startOfPreviousDay = new Date(now);
    startOfPreviousDay.setDate(startOfPreviousDay.getDate() - 1);
    startOfPreviousDay.setHours(0, 0, 0, 0);

    // Calculate growth percentages
    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    // Current month users
    const [
      totalUsers,
      newThisMonth,
      newLastMonth,
      activeToday,
      activeYesterday,
      vendors,
      vendorsLastMonth,
    ] = await Promise.all([
      // Total users
      prisma.user.count(),

      // New users this month
      prisma.user.count({
        where: {
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),

      // New users last month
      prisma.user.count({
        where: {
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),

      // Active users today
      prisma.user.count({
        where: {
          updatedAt: {
            gte: startOfDay,
          },
        },
      }),

      // Active users yesterday
      prisma.user.count({
        where: {
          updatedAt: {
            gte: startOfPreviousDay,
            lt: startOfDay,
          },
        },
      }),

      // Current vendors
      prisma.user.count({
        where: {
          role: "VENDOR",
        },
      }),

      // Vendors last month
      prisma.user.count({
        where: {
          role: "VENDOR",
          createdAt: {
            lt: startOfMonth,
          },
        },
      }),
    ]);

    // Calculate growth percentages
    const newUserGrowth = calculateGrowth(newThisMonth, newLastMonth);
    const activeUserGrowth = calculateGrowth(activeToday, activeYesterday);
    const vendorGrowth = calculateGrowth(vendors, vendorsLastMonth);

    return NextResponse.json({
      data: {
        totalUsers,
        newThisMonth,
        newUserGrowth: newUserGrowth.toFixed(1),
        activeToday,
        activeUserGrowth: activeUserGrowth.toFixed(1),
        vendors,
        vendorGrowth: vendorGrowth.toFixed(1),
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}
