import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import prisma from "../../../../../../prisma/client";

export async function GET(req: NextRequest) {
  const token = await getToken({ req });

  if (!token || token.role !== "VENDOR") {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const vendorId = token.id;

    // Fetch all necessary data in parallel
    const [
      averageRatingAggregate,
      totalReviews,
      positiveReviewsCount,
      unansweredReviewsCount,
    ] = await Promise.all([
      prisma.review.aggregate({
        _avg: { rating: true },
        where: { vendorId },
      }),
      prisma.review.count({
        where: { vendorId },
      }),
      prisma.review.count({
        where: {
          vendorId,
          rating: {
            gte: 4,
          },
        },
      }),
      prisma.review.count({
        where: {
          vendorId,
          response: null,
        },
      }),
    ]);

    const averageRating = averageRatingAggregate._avg.rating ?? 0;
    const positiveReviews =
      totalReviews > 0 ? (positiveReviewsCount / totalReviews) * 100 : 0;

    return NextResponse.json({
      success: true,
      data: {
        averageRating: averageRating.toFixed(1),
        totalReviews,
        positiveReviews: Math.round(positiveReviews),
        unanswered: unansweredReviewsCount,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch review stats" },
      { status: 500 }
    );
  }
}
