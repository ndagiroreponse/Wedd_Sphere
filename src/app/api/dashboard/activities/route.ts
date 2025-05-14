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
    // Get activities from the last 7 days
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

    // Get recent bookings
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
        user: true,
        service: {
          select: {
            name: true,
          },
        },
      },
    });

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
          },
        },
        receiver: {
          select: {
            name: true,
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
      },
    });

    // Format activities for frontend display
    let formatActivities = await Promise.all([
      ...recentUsers.map((user) => ({
        id: user.id,
        type: "registration",
        title: `New ${user.role.toLowerCase()} registered`,
        user: user.name || user.email || "Anonymous User",
        time: user.createdAt,
        category: "user",
      })),
      ...recentBookings.map((booking) => ({
        id: booking.id,
        type: "booking",
        title: `New booking ${booking.status.toLowerCase()}`,
        user: `${booking.user.name} booked ${booking.service.name} with ${booking.user.businessName}`,
        time: booking.createdAt,
        category: "booking",
      })),
      ...recentMessages.map((message) => ({
        id: message.id,
        type: "message",
        title: "New message",
        user: `${message.sender.name} messaged ${message.receiver.name}`,
        time: message.createdAt,
        category: "message",
      })),
      ...recentReviews.map(async (review) => {
        const user = await prisma.user.findUnique({
          where: { id: token.id },
          select: { name: true, businessName: true },
        });

        if (!user) {
          return null;
        }

        return {
          id: review.id,
          type: "review",
          title: `New ${review.rating}-star review`,
          user: `${user.name || "One User"} reviewed ${
            user.businessName || "One Business"
          }`,
          time: review.createdAt,
          category: "review",
        };
      }),
    ]);

    formatActivities = formatActivities.filter(Boolean); // remove null values

    formatActivities.sort((a, b) => {
      if (b === null || b === undefined || a === null || a === undefined) {
        return -1; // or some other default value
      }
      return new Date(b.time).getTime() - new Date(a.time).getTime();
    });

    formatActivities = formatActivities.slice(0, 10); // Return only the 10 most recent activities
    return NextResponse.json({
      activities: formatActivities,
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
