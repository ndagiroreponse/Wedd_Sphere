import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";

export async function GET() {
  try {
    // Get current date and date from 30 days ago for growth calculations
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Helper function to calculate growth percentage safely
    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) {
        // If no previous data, return "+100%" for any current data or "0%" if no current data either
        return current > 0 ? "+100.0%" : "0%";
      }
      const growth = ((current - previous) / previous) * 100;
      return `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`;
    };

    // Count all users
    const totalUsers = await prisma.user.count();

    // Count users from last 30 days
    const recentUsers = await prisma.user.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    // Calculate user growth percentage safely
    const userGrowth = calculateGrowth(recentUsers, totalUsers - recentUsers);

    // Count all vendors
    const totalVendors = await prisma.user.count({
      where: {
        role: "VENDOR",
      },
    });

    // Count vendors from last 30 days
    const recentVendors = await prisma.user.count({
      where: {
        role: "VENDOR",
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    // Calculate vendor growth percentage safely
    const vendorGrowth = calculateGrowth(
      recentVendors,
      totalVendors - recentVendors
    );

    // Count all bookings
    const totalBookings = await prisma.booking.count();

    // Count bookings from last 30 days
    const recentBookings = await prisma.booking.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    // Calculate booking growth percentage safely
    const bookingGrowth = calculateGrowth(
      recentBookings,
      totalBookings - recentBookings
    );

    // Sum all payment amounts for completed payments
    const totalRevenueResult = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: "COMPLETED",
      },
    });
    const totalRevenue = totalRevenueResult._sum.amount || 0;

    const totalRevenuePendingResult = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: "PENDING",
      },
    });
    const totalRevenuePending = totalRevenuePendingResult._sum.amount || 0;

    // Sum recent payment amounts for completed payments
    const recentRevenueResult = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: "COMPLETED",
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    const recentRevenuePendingResult = await prisma.payment.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        status: "PENDING",
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
    });

    const recentRevenue = recentRevenueResult._sum.amount || 0;
    const recentRevenuePending = recentRevenuePendingResult._sum.amount || 0;

    // Calculate revenue growth percentage safely
    const revenueGrowth = calculateGrowth(
      recentRevenue,
      totalRevenue - recentRevenue
    );

    const revenuePendingGrowth = calculateGrowth(
      recentRevenuePending,
      totalRevenuePending - recentRevenuePending
    );

    return NextResponse.json({
      totalUsers,
      totalVendors,
      totalBookings,
      totalRevenue,
      totalRevenuePending,
      userGrowth,
      vendorGrowth,
      bookingGrowth,
      revenueGrowth,
      revenuePendingGrowth,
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
