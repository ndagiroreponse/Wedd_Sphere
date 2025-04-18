import { NextResponse } from "next/server";
import prisma from "../../../../../prisma/client";

export async function GET() {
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
        vendor: {
          select: {
            businessName: true,
          },
        },
        customer: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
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
        customer: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
          },
        },
        vendor: {
          select: {
            businessName: true,
          },
        },
      },
    });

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
      ...recentBookings.map((booking) => ({
        id: booking.id,
        type: "booking",
        title: `New booking ${booking.status.toLowerCase()}`,
        user: `${booking.customer.user.name} booked ${booking.service.name} with ${booking.vendor.businessName}`,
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
      ...recentReviews.map((review) => ({
        id: review.id,
        type: "review",
        title: `New ${review.rating}-star review`,
        user: `${review.customer.user.name} reviewed ${review.vendor.businessName}`,
        time: review.createdAt,
        category: "review",
      })),
    ]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 10); // Return only the 10 most recent activities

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
