import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";
import { Prisma } from "@prisma/client";

export async function GET() {
  try {
    // Get data for the last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const where: Prisma.UserWhereInput = {
      role: "VENDOR", // Only get users with VENDOR role
    };

    // Platform growth data (monthly user signups)
    const monthlyGrowth = await prisma.user.aggregateRaw({
      pipeline: [
        {
          $match: {
            createdAt: { $gte: twelveMonthsAgo },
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

    // User growth by role
    const userGrowth = await prisma.user.aggregateRaw({
      pipeline: [
        {
          $match: {
            createdAt: { $gte: twelveMonthsAgo },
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
            from: "Vendor",
            localField: "vendorId",
            foreignField: "_id",
            as: "vendor",
          },
        },
        {
          $unwind: "$vendor",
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

    // Vendor performance metrics
    const vendorPerformance = await prisma.user.findMany({
      where,
      take: 10,
      orderBy: {
        rating: "desc",
      },
      select: {
        businessName: true,
        rating: true,
        reviewCount: true,
        bookings: {
          select: {
            id: true,
          },
        },
      },
    });

    return NextResponse.json({
      data: {
        monthlyGrowth,
        userGrowth,
        vendorPerformance,
        revenueByCategory,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
