import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { NotificationType } from "@prisma/client";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        vendor: {
          include: {
            user: true,
            location: true,
          },
        },
        service: true,
        customer: {
          include: {
            user: true,
          },
        },
        review: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    // Check if user is authorized to view this booking
    if (
      booking.customerId !== token.id &&
      booking.vendor.userId !== token.id &&
      token.role !== "ADMIN"
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: booking });
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { status } = body;

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        vendor: {
          include: {
            user: true,
          },
        },
        customer: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found" },
        { status: 404 }
      );
    }

    // Check if user is authorized to update this booking
    if (
      booking.vendor.userId !== token.id &&
      token.role !== "ADMIN" &&
      !(booking.customerId === token.id && status === "CANCELLED")
    ) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: params.id },
      data: { status },
      include: {
        vendor: {
          include: {
            user: true,
          },
        },
        customer: {
          include: {
            user: true,
          },
        },
      },
    });

    // Create notification for the other party
    if (token.role === "VENDOR" || token.role === "ADMIN") {
      await prisma.notification.create({
        data: {
          userId: updatedBooking.customer.userId,
          type: `BOOKING_${status}` as unknown as NotificationType,
          title: `Booking ${status.toLowerCase()}`,
          message: `Your booking with ${
            updatedBooking.vendor.businessName
          } has been ${status.toLowerCase()}`,
          referenceId: updatedBooking.id,
        },
      });
    } else {
      await prisma.notification.create({
        data: {
          userId: updatedBooking.vendor.userId,
          type: `BOOKING_${status}` as unknown as NotificationType,
          title: `Booking ${status.toLowerCase()}`,
          message: `Booking with ${
            updatedBooking.customer.user.name
          } has been ${status.toLowerCase()}`,
          referenceId: updatedBooking.id,
        },
      });
    }

    return NextResponse.json({ success: true, data: updatedBooking });
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update booking" },
      { status: 500 }
    );
  }
}
