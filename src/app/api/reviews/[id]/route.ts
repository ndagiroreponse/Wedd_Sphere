import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";
import { reviewSchema } from "../../../../../validations/review.schema";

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
    const validatedData = reviewSchema.parse(body);

    const review = await prisma.review.findUnique({
      where: { id: params.id },
      include: {
        booking: {
          include: {
            customer: true,
          },
        },
      },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found" },
        { status: 404 }
      );
    }

    // Only the original reviewer or admin can update the review
    if (review.booking.customerId !== token.id && token.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const updatedReview = await prisma.review.update({
      where: { id: params.id },
      data: {
        rating: validatedData.rating,
        comment: validatedData.comment,
      },
    });

    // Update vendor's rating
    await updateVendorRating(review.vendorId);

    return NextResponse.json({ success: true, data: updatedReview });
  } catch (error) {
    console.error("Error updating review:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update review" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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
    const review = await prisma.review.findUnique({
      where: { id: params.id },
      include: {
        booking: {
          include: {
            customer: true,
          },
        },
      },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Review not found" },
        { status: 404 }
      );
    }

    // Only the original reviewer or admin can delete the review
    if (review.booking.customerId !== token.id && token.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Forbidden" },
        { status: 403 }
      );
    }

    const vendorId = review.vendorId;
    await prisma.review.delete({
      where: { id: params.id },
    });

    // Update vendor's rating
    await updateVendorRating(vendorId);

    return NextResponse.json(
      { success: true, message: "Review deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting review:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete review" },
      { status: 500 }
    );
  }
}

async function updateVendorRating(vendorId: string) {
  const reviews = await prisma.review.findMany({
    where: { vendorId },
  });

  if (reviews.length === 0) {
    await prisma.vendor.update({
      where: { id: vendorId },
      data: {
        rating: 0,
        reviewCount: 0,
      },
    });
    return;
  }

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
