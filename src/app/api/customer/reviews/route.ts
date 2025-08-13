import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../prisma/client";

export async function POST(req: NextRequest) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { vendorId, rating, comment } = await req.json();

    const review = await prisma.review.create({
      data: {
        vendorId: vendorId,
        customerId: token.id,
        rating,
        comment,
      },
    });

    if (!review) {
      return NextResponse.json(
        { success: false, message: "Failed to create review" },
        { status: 500 }
      );
    }

    // Update the vendor's average rating
    const vendor = await prisma.user.findUnique({
      where: { id: vendorId },
    });

    if (!vendor) {
      return NextResponse.json(
        { success: false, message: "Vendor not found" },
        { status: 404 }
      );
    }

    // Get all reviews for this vendor to calculate accurate average
    const allVendorReviews = await prisma.review.findMany({
      where: { vendorId: vendorId },
    });

    // Calculate new average rating and review count
    const totalReviews = allVendorReviews.length;
    const totalRatingSum = allVendorReviews.reduce(
      (sum, review) => sum + review.rating,
      0
    );
    const averageRating = totalReviews > 0 ? totalRatingSum / totalReviews : 0;

    // Update vendor with correct values
    await prisma.user.update({
      where: { id: vendorId },
      data: {
        rating: averageRating,
        reviewCount: totalReviews,
        reviews: { connect: { id: review.id } },
      },
    });

    if (vendorId) {
      await prisma.notification.create({
        data: {
          title: "New Review",
          message: `You have received a new review from ${
            token.name
          } of rating ${rating} ${comment ? `with comment: ${comment}` : ""}.`,
          userId: vendorId,
          type: "REVIEW_RECEIVED",
        },
      });
    }

    return NextResponse.json({ success: true, data: review }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }
  }
}
