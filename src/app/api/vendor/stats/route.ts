import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

type ChangeData = {
  value: string;
  type: "positive" | "negative" | "neutral";
};

type StatsResponse = {
  totalBookings: number;
  upcomingBookings: number;
  pendingBookings: number;
  newMessages: number;
  averageRating: string;
  monthlyRevenue: number;
  reviewsCount: number;
  changes: {
    totalBookings: ChangeData;
    upcomingBookings: ChangeData;
    pendingBookings: ChangeData;
    newMessages: ChangeData;
    averageRating: ChangeData;
    monthlyRevenue: ChangeData;
  };
};

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Calculate dates for previous week comparison
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    // Current week stats
    const [
      totalBookings,
      upcomingBookings,
      pendingBookings,
      newMessages,
      averageRating,
      monthlyRevenue,
      reviewsCount,
    ] = await Promise.all([
      prisma.booking.count({
        where: { vendorId: token.id as string },
      }),
      prisma.booking.count({
        where: {
          vendorId: token.id as string,
          status: "CONFIRMED",
          date: { gte: now },
        },
      }),
      prisma.booking.count({
        where: {
          vendorId: token.id as string,
          status: "PENDING",
        },
      }),
      prisma.message.count({
        where: {
          receiverId: token.id as string,
          isRead: false,
          createdAt: { gte: startOfMonth },
        },
      }),
      prisma.review.aggregate({
        where: { vendorId: token.id as string },
        _avg: { rating: true },
      }),
      prisma.booking.aggregate({
        where: {
          vendorId: token.id as string,
          status: "COMPLETED",
          createdAt: { gte: startOfMonth },
        },
        _sum: { amount: true },
      }),
      prisma.review.count({
        where: { vendorId: token.id as string },
      }),
    ]);

    // Previous week stats
    const [
      prevWeekTotalBookings,
      prevWeekUpcomingBookings,
      prevWeekPendingBookings,
      prevWeekNewMessages,
      prevWeekAverageRating,
      prevWeekMonthlyRevenue,
    ] = await Promise.all([
      prisma.booking.count({
        where: {
          vendorId: token.id as string,
          createdAt: {
            gte: twoWeeksAgo,
            lt: oneWeekAgo,
          },
        },
      }),
      prisma.booking.count({
        where: {
          vendorId: token.id as string,
          status: "CONFIRMED",
          createdAt: {
            gte: twoWeeksAgo,
            lt: oneWeekAgo,
          },
        },
      }),
      prisma.booking.count({
        where: {
          vendorId: token.id as string,
          status: "PENDING",
          createdAt: {
            gte: twoWeeksAgo,
            lt: oneWeekAgo,
          },
        },
      }),
      prisma.message.count({
        where: {
          receiverId: token.id as string,
          createdAt: {
            gte: twoWeeksAgo,
            lt: oneWeekAgo,
          },
        },
      }),
      prisma.review.aggregate({
        where: {
          vendorId: token.id as string,
          createdAt: {
            gte: twoWeeksAgo,
            lt: oneWeekAgo,
          },
        },
        _avg: { rating: true },
      }),
      prisma.booking.aggregate({
        where: {
          vendorId: token.id as string,
          status: "COMPLETED",
          createdAt: {
            gte: twoWeeksAgo,
            lt: oneWeekAgo,
          },
        },
        _sum: { amount: true },
      }),
    ]);

    // Calculate percentage changes
    const calculateChange = (current: number, previous: number): ChangeData => {
      if (previous === 0)
        return {
          value: current > 0 ? "+100%" : "0%",
          type: current > 0 ? "positive" : "neutral",
        };

      const change = ((current - previous) / previous) * 100;
      const formattedChange =
        change > 0 ? `+${change.toFixed(0)}%` : `${change.toFixed(0)}%`;

      return {
        value: formattedChange,
        type: change > 0 ? "positive" : change < 0 ? "negative" : "neutral",
      };
    };

    // Previous values safe handling (prevent null/undefined)
    const prevTotalBookings = prevWeekTotalBookings || 0;
    const prevUpcomingBookings = prevWeekUpcomingBookings || 0;
    const prevPendingBookings = prevWeekPendingBookings || 0;
    const prevMessages = prevWeekNewMessages || 0;
    const prevRating = prevWeekAverageRating._avg.rating || 0;
    const prevRevenue = prevWeekMonthlyRevenue._sum.amount || 0;

    // Current values safe handling
    const currentRating = parseFloat(
      averageRating._avg.rating?.toString() || "0"
    );
    const currentRevenue = monthlyRevenue._sum.amount || 0;

    // Changes object
    const changes = {
      totalBookings: calculateChange(totalBookings, prevTotalBookings),
      upcomingBookings: calculateChange(upcomingBookings, prevUpcomingBookings),
      pendingBookings: calculateChange(pendingBookings, prevPendingBookings),
      newMessages: calculateChange(newMessages, prevMessages),
      averageRating: calculateChange(currentRating, prevRating),
      monthlyRevenue: calculateChange(currentRevenue, prevRevenue),
    };

    const responseData: StatsResponse = {
      totalBookings,
      upcomingBookings,
      pendingBookings,
      newMessages,
      averageRating: averageRating._avg.rating?.toFixed(1) || "0",
      monthlyRevenue: monthlyRevenue._sum.amount || 0,
      reviewsCount,
      changes,
    };

    return NextResponse.json({ data: responseData });
  } catch (error) {
    console.error("Error fetching stats:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}
