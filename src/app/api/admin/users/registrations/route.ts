import { NextResponse } from "next/server";
import prisma from "../../../../../../prisma/client";

export async function GET() {
  try {
    // Get the current date and calculate dates for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Get all months in the last 6 months
    const months = [];
    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      months.unshift(date);
    }

    // Format month names for display
    const monthNames = months.map((date) =>
      date.toLocaleString("default", { month: "short" })
    );

    // Query for user registrations by month
    const userRegistrations = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        _all: true,
      },
    });

    // Query for vendor registrations by month
    const vendorRegistrations = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        role: "VENDOR",
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        _all: true,
      },
    });

    const customerRegistrations = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        role: "CUSTOMER",
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        _all: true,
      },
    });

    const adminRegistrations = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        role: "ADMIN",
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        _all: true,
      },
    });

    // Process the data into the format needed for the chart
    const result = months.map((month, index) => {
      const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
      const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0);

      const usersCount = userRegistrations
        .filter((reg) => {
          const regDate = new Date(reg.createdAt);
          return regDate >= monthStart && regDate <= monthEnd;
        })
        .reduce((sum, reg) => sum + reg._count._all, 0);

      const vendorsCount = vendorRegistrations
        .filter((reg) => {
          const regDate = new Date(reg.createdAt);
          return regDate >= monthStart && regDate <= monthEnd;
        })
        .reduce((sum, reg) => sum + reg._count._all, 0);

      const customerCount = customerRegistrations
        .filter((reg) => {
          const regDate = new Date(reg.createdAt);
          return regDate >= monthStart && regDate <= monthEnd;
        })
        .reduce((sum, reg) => sum + reg._count._all, 0);

      const adminCount = adminRegistrations
        .filter((reg) => {
          const regDate = new Date(reg.createdAt);
          return regDate >= monthStart && regDate <= monthEnd;
        })
        .reduce((sum, reg) => sum + reg._count._all, 0);

      return {
        month: monthNames[index],
        users: usersCount,
        customers: customerCount,
        vendors: vendorsCount,
        admins: adminCount,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching registration data:", error);
    return NextResponse.json(
      { error: "Failed to fetch registration data" },
      { status: 500 }
    );
  }
}
