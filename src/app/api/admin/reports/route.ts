import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";
import { Prisma } from "@prisma/client";

// Type definitions for MongoDB aggregation results
interface MongoDateObject {
  $date: string;
}

interface RawMonthlyGrowthItem {
  month: MongoDateObject | Date | string;
  count: number;
}

interface RawUserGrowthItem {
  month: MongoDateObject | Date | string;
  customers: number;
  vendors: number;
}

interface FormattedMonthlyGrowthItem {
  month: string;
  count: number;
}

interface FormattedUserGrowthItem {
  month: string;
  customers: number;
  vendors: number;
}

export async function GET() {
  try {
    // Get data for the last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const where: Prisma.UserWhereInput = {
      role: "VENDOR",
    };

    // Platform growth data (monthly user signups) - FIXED
    const monthlyGrowth = await prisma.user.aggregateRaw({
      pipeline: [
        {
          $match: {
            createdAt: { $gte: { $date: twelveMonthsAgo.toISOString() } },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
        {
          $project: {
            month: {
              $dateFromParts: {
                year: "$_id.year",
                month: "$_id.month",
                day: 1,
              },
            },
            count: 1,
            _id: 0,
          },
        },
      ],
    });

    // User growth by role - FIXED
    const userGrowth = await prisma.user.aggregateRaw({
      pipeline: [
        {
          $match: {
            createdAt: { $gte: { $date: twelveMonthsAgo.toISOString() } },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            customers: {
              $sum: {
                $cond: [{ $eq: ["$role", "CUSTOMER"] }, 1, 0],
              },
            },
            vendors: {
              $sum: {
                $cond: [{ $eq: ["$role", "VENDOR"] }, 1, 0],
              },
            },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
        {
          $project: {
            month: {
              $dateFromParts: {
                year: "$_id.year",
                month: "$_id.month",
                day: 1,
              },
            },
            customers: 1,
            vendors: 1,
            _id: 0,
          },
        },
      ],
    });

    // Alternative approach using regular Prisma queries if aggregateRaw continues to fail
    const monthlyGrowthFallback = await prisma.user.groupBy({
      by: ["createdAt"],
      where: {
        createdAt: {
          gte: twelveMonthsAgo,
        },
      },
      _count: {
        id: true,
      },
    });

    // Process fallback data to group by month
    const processedMonthlyGrowth = monthlyGrowthFallback.reduce((acc, item) => {
      const date = new Date(item.createdAt);
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: new Date(date.getFullYear(), date.getMonth(), 1),
          count: 0,
        };
      }
      acc[monthKey].count += item._count.id;
      return acc;
    }, {} as Record<string, { month: Date; count: number }>);

    const userGrowthFallback = await prisma.user.groupBy({
      by: ["createdAt", "role"],
      where: {
        createdAt: {
          gte: twelveMonthsAgo,
        },
      },
      _count: {
        id: true,
      },
    });

    // Process fallback data for user growth by role
    const processedUserGrowth = userGrowthFallback.reduce((acc, item) => {
      const date = new Date(item.createdAt);
      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: new Date(date.getFullYear(), date.getMonth(), 1),
          customers: 0,
          vendors: 0,
        };
      }

      if (item.role === "CUSTOMER") {
        acc[monthKey].customers += item._count.id;
      } else if (item.role === "VENDOR") {
        acc[monthKey].vendors += item._count.id;
      }

      return acc;
    }, {} as Record<string, { month: Date; customers: number; vendors: number }>);

    // Revenue by category
    const revenueByCategory = await prisma.booking.aggregateRaw({
      pipeline: [
        {
          $match: {
            status: "COMPLETED",
          },
        },
        {
          $lookup: {
            from: "User", // Make sure this matches your User collection name
            localField: "vendorId",
            foreignField: "_id",
            as: "vendor",
          },
        },
        {
          $unwind: "$vendor",
        },
        {
          $unwind: "$vendor.categories", // Unwind categories array
        },
        {
          $group: {
            _id: "$vendor.categories",
            revenue: { $sum: "$amount" },
          },
        },
        {
          $sort: {
            revenue: -1,
          },
        },
        {
          $limit: 10,
        },
        {
          $project: {
            category: "$_id",
            revenue: 1,
            _id: 0,
          },
        },
      ],
    });

    // CRITICAL FIX: Format dates properly for frontend consumption
    const formatMonthlyGrowth = (
      data: RawMonthlyGrowthItem[]
    ): FormattedMonthlyGrowthItem[] => {
      return data.map((item: RawMonthlyGrowthItem) => {
        let dateString: string;

        if (
          typeof item.month === "object" &&
          item.month !== null &&
          "$date" in item.month
        ) {
          // MongoDB $date format
          dateString = new Date(
            (item.month as MongoDateObject).$date
          ).toISOString();
        } else if (item.month instanceof Date) {
          // JavaScript Date object
          dateString = item.month.toISOString();
        } else {
          // String format
          dateString = new Date(item.month as string).toISOString();
        }

        return {
          month: dateString,
          count: item.count,
        };
      });
    };

    const formatUserGrowth = (
      data: RawUserGrowthItem[]
    ): FormattedUserGrowthItem[] => {
      return data.map((item: RawUserGrowthItem) => {
        let dateString: string;

        if (
          typeof item.month === "object" &&
          item.month !== null &&
          "$date" in item.month
        ) {
          // MongoDB $date format
          dateString = new Date(
            (item.month as MongoDateObject).$date
          ).toISOString();
        } else if (item.month instanceof Date) {
          // JavaScript Date object
          dateString = item.month.toISOString();
        } else {
          // String format
          dateString = new Date(item.month as string).toISOString();
        }

        return {
          month: dateString,
          customers: item.customers,
          vendors: item.vendors,
        };
      });
    };

    // Use fallback data if aggregateRaw returns empty arrays
    const rawMonthlyGrowth =
      Array.isArray(monthlyGrowth) && monthlyGrowth.length > 0
        ? (monthlyGrowth as RawMonthlyGrowthItem[])
        : Object.values(processedMonthlyGrowth);

    const rawUserGrowth =
      Array.isArray(userGrowth) && userGrowth.length > 0
        ? (userGrowth as RawUserGrowthItem[])
        : Object.values(processedUserGrowth);

    // Format the data for frontend consumption
    const finalMonthlyGrowth = formatMonthlyGrowth(rawMonthlyGrowth);
    const finalUserGrowth = formatUserGrowth(rawUserGrowth);

    // Vendor performance metrics
    const vendorPerformance = await prisma.user.findMany({
      where,
      orderBy: {
        rating: "desc",
      },
    });

    console.log("Monthly Growth Data:", finalMonthlyGrowth);
    console.log("User Growth Data:", finalUserGrowth);

    return NextResponse.json({
      data: {
        monthlyGrowth: finalMonthlyGrowth,
        userGrowth: finalUserGrowth,
        vendorPerformance,
        revenueByCategory,
      },
    });
  } catch (error) {
    console.error("Error in admin reports:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
