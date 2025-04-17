import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../prisma/client";
import { reviewSchema } from "../../../../validations/review.schema";

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const validatedData = reviewSchema.parse(body);

    // Check if booking exists and is completed
    const booking = await prisma.booking.findUnique({
      where: { id: validatedData.bookingId },
      include: {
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

    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        {
          success: false,
          message: "Booking must be completed to leave a review",
        },
        { status: 400 }
      );
    }

    if (booking.customerId !== token.id) {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    // Check if review already exists for this booking
    const existingReview = await prisma.review.findUnique({
      where: { bookingId: validatedData.bookingId },
    });

    if (existingReview) {
      return NextResponse.json(
        { success: false, message: "Review already exists for this booking" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        vendorId: booking.vendorId,
        customerId: booking.customerId,
        bookingId: booking.id,
        rating: validatedData.rating,
        comment: validatedData.comment,
      },
    });

    // Update vendor's rating and review count
    await updateVendorRating(booking.vendorId);

    // Create notification for vendor
    await prisma.notification.create({
      data: {
        userId: booking.vendorId,
        type: "REVIEW_RECEIVED",
        title: "New Review Received",
        message: `You have received a new review from ${booking.customer.user.name}`,
        referenceId: review.id,
      },
    });

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create review" },
      { status: 500 }
    );
  }
}

async function updateVendorRating(vendorId: string) {
  const reviews = await prisma.review.findMany({
    where: { vendorId },
  });

  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  const averageRating = totalRating / reviews.length;

  await prisma.vendor.update({
    where: { id: vendorId },
    data: {
      rating: averageRating,
      reviewCount: reviews.length,
    },
  });
}
