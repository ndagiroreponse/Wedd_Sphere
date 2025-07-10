import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../../prisma/client";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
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

    // Helper function to calculate growth percentage safely
    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) {
        return current > 0 ? "+100.0%" : "0.0%";
      }
      const growth = ((current - previous) / previous) * 100;
      return `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}%`;
    };

    // Determine if filtering by vendor (for vendor dashboard) or showing all (for admin)
    const isVendorSpecific = token.role === "VENDOR";
    const vendorFilter = isVendorSpecific ? { vendorId: token.id } : {};

    const [
      // Total bookings
      totalBookings,

      // Monthly bookings
      bookingsThisMonth,
      bookingsLastMonth,

      // Daily bookings
      bookingsToday,
      bookingsYesterday,

      // Bookings by status
      pendingBookings,
      confirmedBookings, // Fixed: This was labeled as cancelledBookings but counting CONFIRMED
      cancelledBookings, // Fixed: Now properly counting CANCELLED

      // Revenue from paid bookings (confirmed/completed)
      revenuePaidThisMonth,
      revenuePaidLastMonth,

      // Revenue from pending bookings
      revenuePendingThisMonth,
      revenuePendingLastMonth,

      // Active customers (customers with bookings this month)
      activeCustomers,

      // Active customers last month for growth calculation
      activeCustomersLastMonth,
    ] = await Promise.all([
      // Total bookings
      prisma.booking.count({
        where: vendorFilter,
      }),

      // Monthly bookings
      prisma.booking.count({
        where: {
          ...vendorFilter,
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),
      prisma.booking.count({
        where: {
          ...vendorFilter,
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),

      // Daily bookings
      prisma.booking.count({
        where: {
          ...vendorFilter,
          createdAt: {
            gte: startOfDay,
          },
        },
      }),
      prisma.booking.count({
        where: {
          ...vendorFilter,
          createdAt: {
            gte: startOfPreviousDay,
            lt: startOfDay,
          },
        },
      }),

      // Bookings by status
      prisma.booking.count({
        where: {
          ...vendorFilter,
          status: "PENDING",
        },
      }),
      prisma.booking.count({
        where: {
          ...vendorFilter,
          status: "CONFIRMED", // Fixed: This was returning CONFIRMED but labeled as cancelled
        },
      }),
      prisma.booking.count({
        where: {
          ...vendorFilter,
          status: "CANCELLED", // Fixed: Now properly counting CANCELLED
        },
      }),

      // Revenue from paid bookings this month
      prisma.booking.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...vendorFilter,
          isPaid: true,
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),

      // Revenue from paid bookings last month
      prisma.booking.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...vendorFilter,
          isPaid: true,
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),

      // Revenue from pending bookings this month
      prisma.booking.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...vendorFilter,
          isPaid: false,
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),

      // Revenue from pending bookings last month
      prisma.booking.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...vendorFilter,
          isPaid: false,
          createdAt: {
            gte: startOfPreviousMonth,
            lt: startOfMonth,
          },
        },
      }),

      // Active customers this month
      prisma.user.count({
        where: {
          bookings: {
            some: {
              ...vendorFilter,
              createdAt: {
                gte: startOfMonth,
              },
            },
          },
        },
      }),

      // Active customers last month
      prisma.user.count({
        where: {
          bookings: {
            some: {
              ...vendorFilter,
              createdAt: {
                gte: startOfPreviousMonth,
                lt: startOfMonth,
              },
            },
          },
        },
      }),
    ]);

    // Calculate growth percentages
    const bookingGrowth = calculateGrowth(bookingsThisMonth, bookingsLastMonth);
    const dailyBookingGrowth = calculateGrowth(
      bookingsToday,
      bookingsYesterday
    );

    const revenuePaidGrowth = calculateGrowth(
      revenuePaidThisMonth._sum.amount || 0,
      revenuePaidLastMonth._sum.amount || 0
    );

    const revenuePendingGrowth = calculateGrowth(
      revenuePendingThisMonth._sum.amount || 0,
      revenuePendingLastMonth._sum.amount || 0
    );

    // Fixed: activeCustomers is a number from count(), not an aggregate
    const activeCustomersGrowth = calculateGrowth(
      activeCustomers,
      activeCustomersLastMonth
    );

    // Calculate total revenue growth (paid + pending)
    const totalRevenueThisMonth =
      (revenuePaidThisMonth._sum.amount || 0) +
      (revenuePendingThisMonth._sum.amount || 0);
    const totalRevenueLastMonth =
      (revenuePaidLastMonth._sum.amount || 0) +
      (revenuePendingLastMonth._sum.amount || 0);
    const totalRevenueGrowth = calculateGrowth(
      totalRevenueThisMonth,
      totalRevenueLastMonth
    );

    // Calculate cancelled bookings
    const cancelledBookingsThisMonth = await prisma.booking.count({
      where: {
        ...vendorFilter,
        status: "CANCELLED",
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    const cancelledBookingsLastMonth = await prisma.booking.count({
      where: {
        ...vendorFilter,
        status: "CANCELLED",
        createdAt: {
          gte: startOfPreviousMonth,
          lt: startOfMonth,
        },
      },
    });

    // Calculate cancelled bookings growth
    const cancelledBookingsGrowth = calculateGrowth(
      cancelledBookingsThisMonth,
      cancelledBookingsLastMonth
    );

    return NextResponse.json({
      success: true,
      data: {
        // Core metrics
        totalBookings,
        bookingsThisMonth,
        bookingGrowth,
        bookingsToday,
        bookingsYesterday,
        dailyBookingGrowth,

        // Status breakdown
        pendingBookings,
        confirmedBookings, // Fixed: Added confirmed bookings to response
        cancelledBookings,
        cancelledBookingsGrowth,

        // Revenue breakdown
        revenuePaid: revenuePaidThisMonth._sum.amount || 0,
        revenuePaidGrowth,
        revenuePending: revenuePendingThisMonth._sum.amount || 0,
        revenuePendingGrowth,
        totalRevenue: totalRevenueThisMonth,
        totalRevenueGrowth,

        // Customer metrics
        activeCustomers, // Fixed: Now returning the actual count
        activeCustomersGrowth,

        // Additional context
        revenueThisMonth: totalRevenueThisMonth, // For backward compatibility
        revenueGrowth: totalRevenueGrowth, // For backward compatibility
      },
    });
  } catch (error) {
    console.error("Error fetching booking stats:", error);
    if (error instanceof Error) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}
