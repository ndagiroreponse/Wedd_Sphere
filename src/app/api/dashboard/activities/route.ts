import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";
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
    // Get activities from the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get recent user registrations
    const recentUsers = await prisma.user.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // Get recent bookings with proper relationships
    const recentBookings = await prisma.booking.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        status: true,
        createdAt: true,
        customerId: true,
        vendorId: true,
        services: {
          select: {
            service: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    // Get customer and vendor details for bookings
    const bookingActivities = await Promise.all(
      recentBookings.map(async (booking) => {
        const customer = await prisma.user.findUnique({
          where: { id: booking.customerId },
          select: { name: true, email: true },
        });

        const vendor = await prisma.user.findUnique({
          where: { id: booking.vendorId },
          select: { name: true, businessName: true },
        });

        const serviceName =
          booking.services[0]?.service?.name || "Unknown Service";

        return {
          id: booking.id,
          type: "booking",
          title: `New booking ${booking.status.toLowerCase()}`,
          user: `${
            customer?.name || customer?.email || "Unknown Customer"
          } booked ${serviceName} with ${
            vendor?.businessName || vendor?.name || "Unknown Vendor"
          }`,
          time: booking.createdAt,
          category: "booking",
        };
      })
    );

    // Get recent messages
    const recentMessages = await prisma.message.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        createdAt: true,
        sender: {
          select: {
            name: true,
            email: true,
          },
        },
        receiver: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Get recent reviews
    const recentReviews = await prisma.review.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
      select: {
        id: true,
        rating: true,
        createdAt: true,
        customerId: true,
        vendor: {
          select: {
            name: true,
            businessName: true,
          },
        },
      },
    });

    // Get customer details for reviews
    const reviewActivities = await Promise.all(
      recentReviews.map(async (review) => {
        const customer = await prisma.user.findUnique({
          where: { id: review.customerId },
          select: { name: true, email: true },
        });

        return {
          id: review.id,
          type: "review",
          title: `New ${review.rating}-star review`,
          user: `${
            customer?.name || customer?.email || "Unknown Customer"
          } reviewed ${
            review.vendor.businessName || review.vendor.name || "Unknown Vendor"
          }`,
          time: review.createdAt,
          category: "review",
        };
      })
    );

    // Format activities for frontend display
    const formatActivities = [
      ...recentUsers.map((user) => ({
        id: user.id,
        type: "registration",
        title: `New ${user.role.toLowerCase()} registered`,
        user: user.name || user.email || "Anonymous User",
        time: user.createdAt,
        category: "user",
      })),
      ...bookingActivities,
      ...recentMessages.map((message) => ({
        id: message.id,
        type: "message",
        title: "New message",
        user: `${
          message.sender.name || message.sender.email || "Unknown Sender"
        } messaged ${
          message.receiver.name || message.receiver.email || "Unknown Receiver"
        }`,
        time: message.createdAt,
        category: "message",
      })),
      ...reviewActivities,
    ];

    // Sort by time (most recent first) and take top 10
    formatActivities.sort(
      (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
    );

    return NextResponse.json({
      activities: formatActivities,
    });
  } catch (error) {
    console.error("Dashboard activities error:", error);
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
    return NextResponse.json(
      { message: "An unknown error occurred" },
      { status: 500 }
    );
  }
}
